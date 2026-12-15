import lightMap from '../../../assets/image/map/멍지도_사뿐길.svg';
import comfortMap from '../../../assets/image/map/멍지도_든든길_발자국길.svg';
import sniffIcon from '../../../assets/image/map/킁킁길_기본 아이콘.svg';
import sniffTime from '../../../assets/image/map/킁킁길_시간.svg';
import sniffDistance from '../../../assets/image/map/킁킁길_거리.svg';
import lightIcon from '../../../assets/image/map/사뿐길_기본 아이콘.svg';
import lightTime from '../../../assets/image/map/사뿐길_시간.svg';
import lightDistance from '../../../assets/image/map/사뿐길_거리.svg';
import comfortIcon from '../../../assets/image/map/든든길_기본 아이콘.svg';
import comfortTime from '../../../assets/image/map/든든길_시간.svg';
import comfortDistance from '../../../assets/image/map/든든길_거리.svg';
import footprintIcon from '../../../assets/image/map/발자국길_기본 아이콘.svg';
import footprintTime from '../../../assets/image/map/발자국길_시간.svg';
import footprintDistance from '../../../assets/image/map/발자국길_거리.svg';
import { mapAssets } from './mapAssets';

export const dogCourses = [
    {
        name: '킁킁길',
        description: '냄새 맡기 좋은 풀숲과 녹지가 많은 길이에요.',
        color: 'var(--sniff)',
        background: 'var(--sniff-background)',
        icon: sniffIcon,
        timeIcon: sniffTime,
        distanceIcon: sniffDistance,
        map: mapAssets.walkingMap,
        recommendations: ['우이천 옆 킁킁 한 바퀴', '초록길 킁킁 산책'],
    },
    {
        name: '사뿐길',
        description: '평지가 많아 편하게 걷기 좋은 길이에요.',
        color: 'var(--light)',
        background: 'var(--light-background)',
        icon: lightIcon,
        timeIcon: lightTime,
        distanceIcon: lightDistance,
        map: lightMap,
        recommendations: ['우이천 사뿐 산책길', '평지 따라 사뿐 한 바퀴'],
    },
    {
        name: '든든길',
        description: '산책에 필요한 편의시설이 잘 갖춰진 길이에요.',
        color: 'var(--comfort)',
        background: 'var(--comfort-background)',
        icon: comfortIcon,
        timeIcon: comfortTime,
        distanceIcon: comfortDistance,
        map: comfortMap,
        recommendations: ['우이천 든든 산책길', '편의시설 따라 든든 한 바퀴'],
    },
    {
        name: '발자국길',
        description: '이 시간대에 강아지들이 자주 걷는 길이에요.',
        color: 'var(--footprint)',
        background: 'var(--footprint-background)',
        icon: footprintIcon,
        timeIcon: footprintTime,
        distanceIcon: footprintDistance,
        map: comfortMap,
        recommendations: ['우이천 발자국 산책길', '친구들과 발자국 한 바퀴'],
    },
];
