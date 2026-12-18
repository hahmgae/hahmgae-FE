import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { walkApi, walkError } from '@/apis/walk';
import type { RoutePoint } from '@/apis/walk';

type Coordinate = {
    latitude: number;
    longitude: number;
};

type LatLng = object;

type MapInstance = {
    setCenter: (position: LatLng) => void;
    fitBounds: (bounds: object) => void;
    destroy: () => void;
};

type Overlay = {
    setMap: (map: MapInstance | null) => void;
};

type SDK = {
    Position: {
        TOP_LEFT: number;
    };
    LatLng: new (latitude: number, longitude: number) => LatLng;
    LatLngBounds: new () => {
        extend: (position: LatLng) => void;
    };
    Map: new (element: HTMLElement, options: object) => MapInstance;
    Polyline: new (options: object) => Overlay;
    Marker: new (options: object) => Overlay;
    Event: {
        trigger: (map: MapInstance, event: string) => void;
    };
};

type MapWindow = Window & {
    naver?: { maps: SDK };
};

const EMPTY: RoutePoint[] = [];
let sdkPromise: Promise<SDK> | null = null;

function loadSDK(): Promise<SDK> {
    const browser = window as MapWindow;

    if (browser.naver?.maps) {
        return Promise.resolve(browser.naver.maps);
    }

    if (sdkPromise) return sdkPromise;

    const key = import.meta.env.VITE_NAVER_MAP_CLIENT_ID?.trim();

    if (!key) {
        return Promise.reject(new Error('네이버 지도 Client ID를 설정해 주세요.'));
    }

    sdkPromise = new Promise<SDK>((resolve, reject) => {
        const script = document.createElement('script');

        const timer = window.setTimeout(() => {
            script.remove();
            reject(new Error('네이버 지도 로딩 시간이 초과되었습니다.'));
        }, 15000);

        script.src =
            'https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=' + encodeURIComponent(key);
        script.async = true;

        script.onload = () => {
            window.clearTimeout(timer);

            if (browser.naver?.maps) {
                resolve(browser.naver.maps);
            } else {
                reject(new Error('네이버 지도 인증 정보를 확인해 주세요.'));
            }
        };

        script.onerror = () => {
            window.clearTimeout(timer);
            script.remove();
            reject(new Error('네이버 지도를 불러오지 못했습니다.'));
        };

        document.head.append(script);
    }).catch((error: unknown) => {
        sdkPromise = null;
        throw error;
    });

    return sdkPromise;
}

type Props = {
    className?: string;
    style?: CSSProperties;
    points?: RoutePoint[];
    courseId?: string;
    locate?: boolean;
    follow?: boolean;
    onError: (message: string) => void;
};

export default function NaverMap({
    className,
    style,
    points = EMPTY,
    courseId,
    locate = true,
    follow = false,
    onError,
}: Props) {
    const container = useRef<HTMLDivElement>(null);

    const [ready, setReady] = useState<{
        sdk: SDK;
        map: MapInstance;
    } | null>(null);

    const [route, setRoute] = useState<{
        id: string;
        points: RoutePoint[];
    } | null>(null);

    const [position, setPosition] = useState<Coordinate | null>(null);

    useEffect(() => {
        let disposed = false;
        let map: MapInstance | undefined;
        let observer: ResizeObserver | undefined;

        loadSDK()
            .then((sdk) => {
                if (disposed || !container.current) return;

                map = new sdk.Map(container.current, {
                    center: new sdk.LatLng(37.5665, 126.978),
                    zoom: 16,
                    zoomControl: false,
                    mapTypeControl: false,

                    // 왼쪽 아래 저작권 문구 숨김
                    mapDataControl: false,

                    // 거리 눈금 숨김
                    scaleControl: false,

                    // NAVER 로고는 유지하고 지도 왼쪽 위로 이동
                    logoControl: true,
                    logoControlOptions: {
                        position: sdk.Position.TOP_LEFT,
                    },
                });

                const activeMap = map;

                observer = new ResizeObserver(() => {
                    sdk.Event.trigger(activeMap, 'resize');
                });

                observer.observe(container.current);
                setReady({ sdk, map });
            })
            .catch((error: unknown) => {
                if (!disposed) onError(walkError(error));
            });

        return () => {
            disposed = true;
            observer?.disconnect();
            map?.destroy();
        };
    }, [onError]);

    useEffect(() => {
        if (!courseId) return;

        let disposed = false;

        walkApi
            .route(courseId)
            .then((response) => {
                if (!disposed) {
                    setRoute({
                        id: courseId,
                        points: response.points,
                    });
                }
            })
            .catch((error: unknown) => {
                if (!disposed) onError(walkError(error));
            });

        return () => {
            disposed = true;
        };
    }, [courseId, onError]);

    useEffect(() => {
        if (!locate || !ready) return;

        if (!navigator.geolocation) {
            onError('현재 브라우저는 위치 정보를 지원하지 않습니다.');
            return;
        }

        const watcher = navigator.geolocation.watchPosition(
            ({ coords }) => {
                setPosition({
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                });
            },
            () => {
                onError('현재 위치를 확인할 수 없습니다. 위치 권한을 확인해 주세요.');
            },
            {
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 15000,
            },
        );

        return () => {
            navigator.geolocation.clearWatch(watcher);
        };
    }, [locate, ready, onError]);

    const routePoints = courseId && route?.id === courseId ? route.points : EMPTY;

    useEffect(() => {
        if (!ready) return;

        const { sdk, map } = ready;
        const overlays: Overlay[] = [];

        for (const [list, color] of [
            [routePoints, '#6685ed'],
            [points, '#09c96f'],
        ] as const) {
            const groups = new Map<number, LatLng[]>();

            for (const point of [...list].sort((a, b) => a.seq - b.seq)) {
                if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) {
                    continue;
                }

                const group = groups.get(point.segmentNo) ?? [];

                group.push(new sdk.LatLng(point.latitude, point.longitude));

                groups.set(point.segmentNo, group);
            }

            for (const path of groups.values()) {
                if (path.length > 1) {
                    overlays.push(
                        new sdk.Polyline({
                            map,
                            path,
                            strokeColor: color,
                            strokeWeight: 5,
                            strokeOpacity: 0.9,
                        }),
                    );
                }
            }
        }

        if (position) {
            overlays.push(
                new sdk.Marker({
                    map,
                    position: new sdk.LatLng(position.latitude, position.longitude),
                    title: '현재 위치',
                }),
            );
        }

        return () => {
            overlays.forEach((overlay) => overlay.setMap(null));
        };
    }, [ready, points, routePoints, position]);

    useEffect(() => {
        if (!ready) return;

        const { sdk, map } = ready;
        const focus = routePoints.length ? routePoints : points;

        if (follow && position) {
            map.setCenter(new sdk.LatLng(position.latitude, position.longitude));
        } else if (focus.length) {
            const bounds = new sdk.LatLngBounds();

            for (const point of focus) {
                bounds.extend(new sdk.LatLng(point.latitude, point.longitude));
            }

            map.fitBounds(bounds);
        } else if (position) {
            map.setCenter(new sdk.LatLng(position.latitude, position.longitude));
        }
    }, [ready, routePoints, points, position, follow]);

    return (
        <div
            ref={container}
            className={className}
            style={style}
            role="region"
            aria-label="네이버 지도"
        />
    );
}
