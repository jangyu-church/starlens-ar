import type { StarEntry } from '../types/celestial';

/**
 * Real J2000 Equatorial Catalog of Named & Constellation-Forming Stars
 * RA in decimal hours (0..24), Dec in decimal degrees (-90..+90)
 */
export const NAMED_STARS: StarEntry[] = [
  // === 작은곰자리 (Ursa Minor) ===
  { id: 'polaris', nameKo: '북극성 (폴라리스)', nameEn: 'Polaris (α UMi)', constellationId: 'umi', ra: 2.5303, dec: 89.2641, mag: 1.98, bv: 0.60, distanceLy: 433, description: '천구의 북극에 가장 가까운 별로, 밤하늘에서 거의 움직이지 않아 예로부터 정북쪽 길잡이 역할을 해온 2등성입니다.' },
  { id: 'kochab', nameKo: '코카브', nameEn: 'Kochab (β UMi)', constellationId: 'umi', ra: 14.8451, dec: 74.1555, mag: 2.08, bv: 1.47, distanceLy: 131 },
  { id: 'pherkad', nameKo: '페르카드', nameEn: 'Pherkad (γ UMi)', constellationId: 'umi', ra: 15.3455, dec: 71.8340, mag: 3.05, bv: 0.06, distanceLy: 487 },
  { id: 'yildun', nameKo: '일둔', nameEn: 'Yildun (δ UMi)', constellationId: 'umi', ra: 17.5369, dec: 86.5864, mag: 4.36, bv: 0.02, distanceLy: 172 },
  { id: 'urodelus', nameKo: '엡실론 작은곰', nameEn: 'ε UMi', constellationId: 'umi', ra: 16.7662, dec: 82.0372, mag: 4.23, bv: 0.90, distanceLy: 303 },
  { id: 'ahfa', nameKo: '제타 작은곰', nameEn: 'ζ UMi', constellationId: 'umi', ra: 15.7343, dec: 77.7945, mag: 4.32, bv: 0.04, distanceLy: 369 },
  { id: 'anwar', nameKo: '안와르 알 파르카다인', nameEn: 'η UMi', constellationId: 'umi', ra: 16.2918, dec: 75.7553, mag: 4.95, bv: 0.37, distanceLy: 97 },

  // === 큰곰자리 / 북두칠성 (Ursa Major) ===
  { id: 'dubhe', nameKo: '두베 (천추)', nameEn: 'Dubhe (α UMa)', constellationId: 'uma', ra: 11.0621, dec: 61.7510, mag: 1.79, bv: 1.07, distanceLy: 123, description: '북두칠성 국자 사발 끝부분의 별로, 메라크와 이은 선을 5배 연장하면 북극성을 찾을 수 있는 지극성입니다.' },
  { id: 'merak', nameKo: '메라크 (천선)', nameEn: 'Merak (β UMa)', constellationId: 'uma', ra: 11.0307, dec: 56.3824, mag: 2.37, bv: -0.02, distanceLy: 79 },
  { id: 'phecda', nameKo: '페크다 (천기)', nameEn: 'Phecda (γ UMa)', constellationId: 'uma', ra: 11.8972, dec: 53.6948, mag: 2.44, bv: 0.00, distanceLy: 83 },
  { id: 'megrez', nameKo: '메그레즈 (천권)', nameEn: 'Megrez (δ UMa)', constellationId: 'uma', ra: 12.2571, dec: 57.0326, mag: 3.31, bv: 0.08, distanceLy: 80 },
  { id: 'alioth', nameKo: '알리오트 (옥형)', nameEn: 'Alioth (ε UMa)', constellationId: 'uma', ra: 12.9005, dec: 55.9598, mag: 1.77, bv: -0.02, distanceLy: 82 },
  { id: 'mizar', nameKo: '미자르 (개양)', nameEn: 'Mizar (ζ UMa)', constellationId: 'uma', ra: 13.3987, dec: 54.9254, mag: 2.23, bv: 0.02, distanceLy: 83, description: '북두칠성 손잡이 끝에서 두 번째 별로, 시력이 좋으면 바로 옆의 동반성 알코르를 함께 볼 수 있는 유명한 다중성입니다.' },
  { id: 'alkaid', nameKo: '알카이드 (요광)', nameEn: 'Alkaid (η UMa)', constellationId: 'uma', ra: 13.7923, dec: 49.3133, mag: 1.86, bv: -0.19, distanceLy: 104 },
  { id: 'muscida', nameKo: '무스시다', nameEn: 'Muscida (ο UMa)', constellationId: 'uma', ra: 8.5045, dec: 60.7181, mag: 3.35, bv: 0.85, distanceLy: 179 },
  { id: 'talitha', nameKo: '탈리타', nameEn: 'Talitha (ι UMa)', constellationId: 'uma', ra: 8.9868, dec: 48.0418, mag: 3.14, bv: 0.19, distanceLy: 47 },
  { id: 'tania_bor', nameKo: '타니아 보레알리스', nameEn: 'λ UMa', constellationId: 'uma', ra: 10.2852, dec: 42.9144, mag: 3.45, bv: 0.03, distanceLy: 138 },
  { id: 'alula_bor', nameKo: '알룰라 보레알리스', nameEn: 'ν UMa', constellationId: 'uma', ra: 11.3085, dec: 33.0943, mag: 3.49, bv: 1.40, distanceLy: 399 },

  // === 카시오페이아자리 (Cassiopeia) ===
  { id: 'schedar', nameKo: '셰다르', nameEn: 'Schedar (α Cas)', constellationId: 'cas', ra: 0.6751, dec: 56.5373, mag: 2.24, bv: 1.17, distanceLy: 228, description: '카시오페이아자리의 W자 모양을 이루는 주황색 거성입니다.' },
  { id: 'caph', nameKo: '카프', nameEn: 'Caph (β Cas)', constellationId: 'cas', ra: 0.1529, dec: 59.1498, mag: 2.28, bv: 0.34, distanceLy: 55 },
  { id: 'gamma_cas', nameKo: '감마 카시오페이아', nameEn: 'Navi (γ Cas)', constellationId: 'cas', ra: 0.9451, dec: 60.7167, mag: 2.47, bv: -0.15, distanceLy: 550 },
  { id: 'ruchbah', nameKo: '루크바', nameEn: 'Ruchbah (δ Cas)', constellationId: 'cas', ra: 1.4303, dec: 60.2353, mag: 2.68, bv: 0.13, distanceLy: 99 },
  { id: 'segin', nameKo: '세긴', nameEn: 'Segin (ε Cas)', constellationId: 'cas', ra: 1.9066, dec: 63.6701, mag: 3.35, bv: -0.15, distanceLy: 442 },

  // === 세페우스자리 (Cepheus) ===
  { id: 'alderamin', nameKo: '알데라민', nameEn: 'Alderamin (α Cep)', constellationId: 'cep', ra: 21.3096, dec: 62.5856, mag: 2.45, bv: 0.22, distanceLy: 49 },
  { id: 'alfirk', nameKo: '알피르크', nameEn: 'Alfirk (β Cep)', constellationId: 'cep', ra: 21.4777, dec: 70.5607, mag: 3.23, bv: -0.22, distanceLy: 685 },
  { id: 'errai', nameKo: '에라이', nameEn: 'Errai (γ Cep)', constellationId: 'cep', ra: 23.6558, dec: 77.6323, mag: 3.21, bv: 1.03, distanceLy: 45 },
  { id: 'zeta_cep', nameKo: '제타 세페우스', nameEn: 'ζ Cep', constellationId: 'cep', ra: 22.1813, dec: 58.2013, mag: 3.35, bv: 1.57, distanceLy: 840 },
  { id: 'iota_cep', nameKo: '이오타 세페우스', nameEn: 'ι Cep', constellationId: 'cep', ra: 22.8267, dec: 66.2004, mag: 3.52, bv: 1.05, distanceLy: 115 },

  // === 용자리 (Draco) ===
  { id: 'eltanin', nameKo: '엘타닌', nameEn: 'Eltanin (γ Dra)', constellationId: 'dra', ra: 17.9434, dec: 51.4889, mag: 2.24, bv: 1.52, distanceLy: 154 },
  { id: 'rastaban', nameKo: '라스타반', nameEn: 'Rastaban (β Dra)', constellationId: 'dra', ra: 17.5072, dec: 52.3014, mag: 2.79, bv: 0.98, distanceLy: 380 },
  { id: 'athebyne', nameKo: '에타 용자리', nameEn: 'Athebyne (η Dra)', constellationId: 'dra', ra: 16.3999, dec: 61.5142, mag: 2.73, bv: 0.91, distanceLy: 92 },
  { id: 'edich', nameKo: '에디시', nameEn: 'Edasich (ι Dra)', constellationId: 'dra', ra: 15.4154, dec: 58.9661, mag: 3.29, bv: 1.18, distanceLy: 101 },
  { id: 'thuban', nameKo: '투반', nameEn: 'Thuban (α Dra)', constellationId: 'dra', ra: 14.0732, dec: 64.3758, mag: 3.67, bv: -0.05, distanceLy: 303, description: '기원전 2800년경 고대 이집트 피라미드 건설 시대의 북극성이었던 별입니다.' },
  { id: 'giausar', nameKo: '기아우사르', nameEn: 'Giausar (λ Dra)', constellationId: 'dra', ra: 11.5236, dec: 69.3311, mag: 3.84, bv: 1.62, distanceLy: 334 },
  { id: 'altais', nameKo: '알타이스', nameEn: 'Altais (δ Dra)', constellationId: 'dra', ra: 19.2089, dec: 67.6615, mag: 3.07, bv: 1.00, distanceLy: 97 },

  // === 오리온자리 (Orion) ===
  { id: 'betelgeuse', nameKo: '베텔게우스', nameEn: 'Betelgeuse (α Ori)', constellationId: 'ori', ra: 5.9195, dec: 7.4071, mag: 0.50, bv: 1.85, distanceLy: 548, description: '오리온의 왼쪽 어깨에서 붉게 타오르는 적색초거성으로, 겨울의 대삼각형을 이루는 대표 일등성입니다.' },
  { id: 'rigel', nameKo: '리겔', nameEn: 'Rigel (β Ori)', constellationId: 'ori', ra: 5.2423, dec: -8.2016, mag: 0.13, bv: -0.03, distanceLy: 863, description: '오리온의 오른쪽 발목에 위치한 청백색 초거성으로, 태양보다 수만 배 밝게 빛납니다.' },
  { id: 'bellatrix', nameKo: '벨라트릭스', nameEn: 'Bellatrix (γ Ori)', constellationId: 'ori', ra: 5.4189, dec: 6.3497, mag: 1.64, bv: -0.22, distanceLy: 250 },
  { id: 'mintaka', nameKo: '민타카', nameEn: 'Mintaka (δ Ori)', constellationId: 'ori', ra: 5.5334, dec: -0.2991, mag: 2.23, bv: -0.22, distanceLy: 1200 },
  { id: 'alnilam', nameKo: '알닐람', nameEn: 'Alnilam (ε Ori)', constellationId: 'ori', ra: 5.6036, dec: -1.2019, mag: 1.69, bv: -0.19, distanceLy: 2000, description: '오리온자리 삼태성의 한가운데 별로 매우 밝은 청색 초거성입니다.' },
  { id: 'alnitak', nameKo: '알니탁', nameEn: 'Alnitak (ζ Ori)', constellationId: 'ori', ra: 5.6793, dec: -1.9428, mag: 1.77, bv: -0.21, distanceLy: 1260 },
  { id: 'saiph', nameKo: '사이프', nameEn: 'Saiph (κ Ori)', constellationId: 'ori', ra: 5.7959, dec: -9.6696, mag: 2.09, bv: -0.18, distanceLy: 650 },
  { id: 'meissa', nameKo: '메이사', nameEn: 'Meissa (λ Ori)', constellationId: 'ori', ra: 5.5855, dec: 9.9342, mag: 3.33, bv: -0.18, distanceLy: 1100 },

  // === 큰개자리 (Canis Major) ===
  { id: 'sirius', nameKo: '시리우스 (천랑성)', nameEn: 'Sirius (α CMa)', constellationId: 'cma', ra: 6.7525, dec: -16.7161, mag: -1.46, bv: 0.00, distanceLy: 8.6, description: '태양을 제외하고 지구 밤하늘에서 가장 밝게 빛나는 별(-1.46등급)입니다. 지구에서 불과 8.6광년 떨어져 있습니다.' },
  { id: 'mirzam', nameKo: '미르잠', nameEn: 'Mirzam (β CMa)', constellationId: 'cma', ra: 6.3783, dec: -17.9559, mag: 1.98, bv: -0.23, distanceLy: 490 },
  { id: 'wezen', nameKo: '웨젠', nameEn: 'Wezen (δ CMa)', constellationId: 'cma', ra: 7.1399, dec: -26.3932, mag: 1.83, bv: 0.67, distanceLy: 1600 },
  { id: 'adhara', nameKo: '아다라', nameEn: 'Adhara (ε CMa)', constellationId: 'cma', ra: 6.9771, dec: -28.9721, mag: 1.50, bv: -0.21, distanceLy: 430 },
  { id: 'aludra', nameKo: '알루드라', nameEn: 'Aludra (η CMa)', constellationId: 'cma', ra: 7.4017, dec: -29.3031, mag: 2.45, bv: -0.08, distanceLy: 2000 },

  // === 작은개자리 (Canis Minor) ===
  { id: 'procyon', nameKo: '프로키온', nameEn: 'Procyon (α CMi)', constellationId: 'cmi', ra: 7.6550, dec: 5.2250, mag: 0.34, bv: 0.42, distanceLy: 11.5, description: '시리우스, 베텔게우스와 함께 겨울의 대삼각형을 완성하는 매우 가까운 일등성입니다.' },
  { id: 'gomeisa', nameKo: '고메이사', nameEn: 'Gomeisa (β CMi)', constellationId: 'cmi', ra: 7.4525, dec: 8.2893, mag: 2.89, bv: -0.09, distanceLy: 162 },

  // === 황소자리 (Taurus) ===
  { id: 'aldebaran', nameKo: '알데바란', nameEn: 'Aldebaran (α Tau)', constellationId: 'tau', ra: 4.5987, dec: 16.5093, mag: 0.85, bv: 1.54, distanceLy: 65, description: '성난 황소의 붉은 눈 위치에서 주황빛으로 빛나는 겨울철 대표 일등성입니다.' },
  { id: 'elnath', nameKo: '엘나트', nameEn: 'Elnath (β Tau)', constellationId: 'tau', ra: 5.4382, dec: 28.6075, mag: 1.65, bv: -0.13, distanceLy: 134 },
  { id: 'tianguan', nameKo: '티안관', nameEn: 'Tianguan (ζ Tau)', constellationId: 'tau', ra: 5.6274, dec: 21.1426, mag: 3.01, bv: -0.19, distanceLy: 440 },
  { id: 'hyadum_i', nameKo: '히아둠 I', nameEn: 'Prima Hyadum (γ Tau)', constellationId: 'tau', ra: 4.3299, dec: 15.6276, mag: 3.65, bv: 0.99, distanceLy: 154 },
  { id: 'ain', nameKo: '아인', nameEn: 'Ain (ε Tau)', constellationId: 'tau', ra: 4.4769, dec: 19.1804, mag: 3.53, bv: 1.01, distanceLy: 147 },
  { id: 'alcyone', nameKo: '알키오네 (플레이아데스)', nameEn: 'Alcyone (η Tau)', constellationId: 'tau', ra: 3.7914, dec: 24.1051, mag: 2.87, bv: -0.09, distanceLy: 440, description: '좀생이별(플레이아데스 성단)에서 가장 밝은 별입니다.' },
  { id: 'lambda_tau', nameKo: '람다 황소자리', nameEn: 'λ Tau', constellationId: 'tau', ra: 4.0113, dec: 12.4903, mag: 3.47, bv: -0.12, distanceLy: 480 },

  // === 마차부자리 (Auriga) ===
  { id: 'capella', nameKo: '카펠라', nameEn: 'Capella (α Aur)', constellationId: 'aur', ra: 5.2782, dec: 45.9980, mag: 0.08, bv: 0.80, distanceLy: 43, description: '겨울 밤하늘 머리 위 높이 노란빛으로 반짝이는 밝은 일등성으로, 실제론 네 개의 별이 도는 다중성계입니다.' },
  { id: 'menkalinan', nameKo: '멘칼리난', nameEn: 'Menkalinan (β Aur)', constellationId: 'aur', ra: 5.9921, dec: 44.9474, mag: 1.90, bv: 0.03, distanceLy: 81 },
  { id: 'mahasim', nameKo: '마하심', nameEn: 'Mahasim (θ Aur)', constellationId: 'aur', ra: 5.9954, dec: 37.2126, mag: 2.62, bv: -0.08, distanceLy: 166 },
  { id: 'hassaleh', nameKo: '하살레', nameEn: 'Hassaleh (ι Aur)', constellationId: 'aur', ra: 4.9499, dec: 33.1661, mag: 2.69, bv: 1.53, distanceLy: 490 },
  { id: 'almaaz', nameKo: '알마즈', nameEn: 'Almaaz (ε Aur)', constellationId: 'aur', ra: 5.0329, dec: 43.8233, mag: 2.99, bv: 0.54, distanceLy: 2000 },

  // === 쌍둥이자리 (Gemini) ===
  { id: 'pollux', nameKo: '폴룩스', nameEn: 'Pollux (β Gem)', constellationId: 'gem', ra: 7.7553, dec: 28.0262, mag: 1.14, bv: 1.00, distanceLy: 34, description: '쌍둥이 형제 중 동생 폴룩스의 머리에 해당하는 주황빛 일등성이며 외계행성을 거느리고 있습니다.' },
  { id: 'castor', nameKo: '카스토르', nameEn: 'Castor (α Gem)', constellationId: 'gem', ra: 7.5767, dec: 31.8883, mag: 1.58, bv: 0.03, distanceLy: 51, description: '쌍둥이 형 카스토르의 머리에 해당하는 별로 무려 6개의 별이 중력으로 묶인 육중성계입니다.' },
  { id: 'alhena', nameKo: '알헤나', nameEn: 'Alhena (γ Gem)', constellationId: 'gem', ra: 6.6285, dec: 16.3993, mag: 1.93, bv: 0.00, distanceLy: 109 },
  { id: 'wasat', nameKo: '와사트', nameEn: 'Wasat (δ Gem)', constellationId: 'gem', ra: 7.3355, dec: 21.9823, mag: 3.53, bv: 0.34, distanceLy: 60 },
  { id: 'mebsuta', nameKo: '메브수타', nameEn: 'Mebsuta (ε Gem)', constellationId: 'gem', ra: 6.7329, dec: 25.1311, mag: 2.98, bv: 1.40, distanceLy: 840 },
  { id: 'tejat', nameKo: '테자트', nameEn: 'Tejat (μ Gem)', constellationId: 'gem', ra: 6.3826, dec: 22.5136, mag: 2.87, bv: 1.64, distanceLy: 230 },

  // === 페가수스자리 (Pegasus) ===
  { id: 'markab', nameKo: '마르카브', nameEn: 'Markab (α Peg)', constellationId: 'peg', ra: 23.0793, dec: 15.2053, mag: 2.49, bv: -0.04, distanceLy: 133, description: '가을의 대사각형을 이루는 네 별 중 남서쪽 모서리 별입니다.' },
  { id: 'scheat', nameKo: '셰아트', nameEn: 'Scheat (β Peg)', constellationId: 'peg', ra: 23.0629, dec: 28.0828, mag: 2.42, bv: 1.67, distanceLy: 196 },
  { id: 'algenib', nameKo: '알게니브', nameEn: 'Algenib (γ Peg)', constellationId: 'peg', ra: 0.2206, dec: 15.1836, mag: 2.83, bv: -0.23, distanceLy: 390 },
  { id: 'enif', nameKo: '에니프', nameEn: 'Enif (ε Peg)', constellationId: 'peg', ra: 21.7364, dec: 9.8750, mag: 2.39, bv: 1.53, distanceLy: 690 },
  { id: 'homam', nameKo: '호맘', nameEn: 'Homam (ζ Peg)', constellationId: 'peg', ra: 22.6910, dec: 10.8314, mag: 3.40, bv: -0.09, distanceLy: 204 },
  { id: 'matar', nameKo: '마타르', nameEn: 'Matar (η Peg)', constellationId: 'peg', ra: 22.7167, dec: 30.2212, mag: 2.94, bv: 0.86, distanceLy: 215 },

  // === 안드로메다자리 (Andromeda) ===
  { id: 'alpheratz', nameKo: '알페라츠', nameEn: 'Alpheratz (α And)', constellationId: 'and', ra: 0.1398, dec: 29.0904, mag: 2.06, bv: -0.11, distanceLy: 97, description: '안드로메다 공주의 머리에 위치하며 페가수스의 가을 대사각형 북동쪽 모서리를 함께 이룹니다.' },
  { id: 'mirach', nameKo: '미라크', nameEn: 'Mirach (β And)', constellationId: 'and', ra: 1.1622, dec: 35.6206, mag: 2.06, bv: 1.58, distanceLy: 197, description: '안드로메다 은하(M31)를 찾을 때 기준이 되는 붉은 거성입니다.' },
  { id: 'almach', nameKo: '알마크', nameEn: 'Almach (γ And)', constellationId: 'and', ra: 2.0650, dec: 42.3297, mag: 2.10, bv: 1.37, distanceLy: 350, description: '망원경으로 보면 황금빛과 청록빛 보석처럼 나뉘어 보이는 아름다운 이중성입니다.' },
  { id: 'delta_and', nameKo: '델타 안드로메다', nameEn: 'δ And', constellationId: 'and', ra: 0.6555, dec: 30.8610, mag: 3.27, bv: 1.28, distanceLy: 105 },

  // === 페르세우스자리 (Perseus) ===
  { id: 'mirfak', nameKo: '미르파크', nameEn: 'Mirfak (α Per)', constellationId: 'per', ra: 3.4054, dec: 49.8612, mag: 1.79, bv: 0.48, distanceLy: 510 },
  { id: 'algol', nameKo: '알골', nameEn: 'Algol (β Per)', constellationId: 'per', ra: 3.1361, dec: 40.9556, mag: 2.12, bv: -0.05, distanceLy: 90, description: '메두사의 눈을 상징하며 2.87일 주기로 밝기가 변하는 대표적인 식변광성입니다.' },
  { id: 'atik', nameKo: '아티크', nameEn: 'Atik (ζ Per)', constellationId: 'per', ra: 3.9022, dec: 31.8836, mag: 2.85, bv: 0.12, distanceLy: 750 },
  { id: 'menkib', nameKo: '멘키브', nameEn: 'ε Per', constellationId: 'per', ra: 3.9642, dec: 40.0102, mag: 2.89, bv: -0.18, distanceLy: 640 },
  { id: 'miram', nameKo: '미람', nameEn: 'Miram (η Per)', constellationId: 'per', ra: 2.8439, dec: 55.8955, mag: 3.76, bv: 1.69, distanceLy: 880 },
  { id: 'gamma_per', nameKo: '감마 페르세우스', nameEn: 'γ Per', constellationId: 'per', ra: 3.0794, dec: 53.5064, mag: 2.93, bv: 0.70, distanceLy: 243 },

  // === 양자리 (Aries) ===
  { id: 'hamal', nameKo: '하말', nameEn: 'Hamal (α Ari)', constellationId: 'ari', ra: 2.1196, dec: 23.4624, mag: 2.00, bv: 1.15, distanceLy: 66 },
  { id: 'sheratan', nameKo: '셰라탄', nameEn: 'Sheratan (β Ari)', constellationId: 'ari', ra: 1.9107, dec: 20.8080, mag: 2.64, bv: 0.13, distanceLy: 59 },
  { id: 'mesarthim', nameKo: '메사르팀', nameEn: 'Mesarthim (γ Ari)', constellationId: 'ari', ra: 1.8923, dec: 19.2937, mag: 3.88, bv: -0.04, distanceLy: 164 },

  // === 고래자리 (Cetus) ===
  { id: 'diphda', nameKo: '디프다', nameEn: 'Diphda (β Cet)', constellationId: 'cet', ra: 0.7265, dec: -17.9866, mag: 2.04, bv: 1.02, distanceLy: 96 },
  { id: 'menkar', nameKo: '멘카르', nameEn: 'Menkar (α Cet)', constellationId: 'cet', ra: 3.0380, dec: 4.0897, mag: 2.53, bv: 1.64, distanceLy: 249 },
  { id: 'kaffaljidhma', nameKo: '카팔지드마', nameEn: 'Kaffaljidhma (γ Cet)', constellationId: 'cet', ra: 2.7214, dec: 3.2358, mag: 3.47, bv: 0.09, distanceLy: 80 },
  { id: 'mira', nameKo: '미라', nameEn: 'Mira (ο Cet)', constellationId: 'cet', ra: 2.3224, dec: -2.9776, mag: 3.04, bv: 1.42, distanceLy: 300, description: '경이로운 별이라는 뜻으로, 약 332일 주기로 밝기가 크게 변하는 장주기 맥동변광성입니다.' },
  { id: 'baten_kaitos', nameKo: '바텐 카이토스', nameEn: 'Baten Kaitos (ζ Cet)', constellationId: 'cet', ra: 1.8572, dec: -10.3350, mag: 3.73, bv: 1.14, distanceLy: 235 },
  { id: 'iota_cet', nameKo: '이오타 고래자리', nameEn: 'ι Cet', constellationId: 'cet', ra: 0.3238, dec: -8.8239, mag: 3.56, bv: 1.22, distanceLy: 290 },

  // === 물고기자리 (Pisces) ===
  { id: 'alrescha', nameKo: '알레샤', nameEn: 'Alrescha (α Psc)', constellationId: 'psc', ra: 2.0340, dec: 2.7638, mag: 3.82, bv: 0.00, distanceLy: 151 },
  { id: 'alpherg', nameKo: '알페르그', nameEn: 'Alpherg (η Psc)', constellationId: 'psc', ra: 1.5247, dec: 15.3458, mag: 3.62, bv: 0.97, distanceLy: 350 },
  { id: 'gamma_psc', nameKo: '감마 물고기자리', nameEn: 'γ Psc', constellationId: 'psc', ra: 23.2861, dec: 3.2823, mag: 3.69, bv: 0.92, distanceLy: 138 },
  { id: 'omega_psc', nameKo: '오메가 물고기자리', nameEn: 'ω Psc', constellationId: 'psc', ra: 23.9896, dec: 6.8633, mag: 4.01, bv: 0.42, distanceLy: 106 },

  // === 물병자리 (Aquarius) ===
  { id: 'sadalsuud', nameKo: '사달수우드', nameEn: 'Sadalsuud (β Aqr)', constellationId: 'aqr', ra: 21.5260, dec: -5.5712, mag: 2.91, bv: 0.83, distanceLy: 540 },
  { id: 'sadalmelik', nameKo: '사달멜리크', nameEn: 'Sadalmelik (α Aqr)', constellationId: 'aqr', ra: 22.0964, dec: -0.3199, mag: 2.96, bv: 0.98, distanceLy: 520 },
  { id: 'skat', nameKo: '스카트', nameEn: 'Skat (δ Aqr)', constellationId: 'aqr', ra: 22.9108, dec: -15.8208, mag: 3.27, bv: 0.05, distanceLy: 160 },
  { id: 'zeta_aqr', nameKo: '제타 물병자리', nameEn: 'ζ Aqr', constellationId: 'aqr', ra: 22.4808, dec: -0.0200, mag: 3.65, bv: 0.43, distanceLy: 92 },

  // === 남쪽물고기자리 (Piscis Austrinus) ===
  { id: 'fomalhaut', nameKo: '포말하우트', nameEn: 'Fomalhaut (α PsA)', constellationId: 'psa', ra: 22.9608, dec: -29.6222, mag: 1.16, bv: 0.09, distanceLy: 25, description: '가을 남쪽 밤하늘에서 홀로 빛나 가을의 외로운 별이라 불리는 일등성입니다.' },
  { id: 'eps_psa', nameKo: '엡실론 남쪽물고기', nameEn: 'ε PsA', constellationId: 'psa', ra: 22.6776, dec: -27.0436, mag: 4.17, bv: -0.11, distanceLy: 740 },
  { id: 'delta_psa', nameKo: '델타 남쪽물고기', nameEn: 'δ PsA', constellationId: 'psa', ra: 22.9317, dec: -32.5398, mag: 4.21, bv: 0.99, distanceLy: 170 },

  // === 염소자리 (Capricornus) ===
  { id: 'deneb_algedi', nameKo: '데네브 알게디', nameEn: 'Deneb Algedi (δ Cap)', constellationId: 'cap', ra: 21.7840, dec: -16.1273, mag: 2.87, bv: 0.29, distanceLy: 39 },
  { id: 'dabih', nameKo: '다비', nameEn: 'Dabih (β Cap)', constellationId: 'cap', ra: 20.3501, dec: -14.7815, mag: 3.08, bv: 0.79, distanceLy: 328 },
  { id: 'algiedi', nameKo: '알기에디', nameEn: 'Algedi (α² Cap)', constellationId: 'cap', ra: 20.2940, dec: -12.5449, mag: 3.57, bv: 0.94, distanceLy: 109 },
  { id: 'omega_cap', nameKo: '오메가 염소자리', nameEn: 'ω Cap', constellationId: 'cap', ra: 20.8617, dec: -26.9189, mag: 4.11, bv: 1.63, distanceLy: 630 },

  // === 사자자리 (Leo) ===
  { id: 'regulus', nameKo: '레굴루스', nameEn: 'Regulus (α Leo)', constellationId: 'leo', ra: 10.1395, dec: 11.9672, mag: 1.35, bv: -0.11, distanceLy: 79, description: '작은 왕이라는 이름을 가진 봄철 일등성으로, 사자의 심장에 위치하며 황도 바로 위에 있습니다.' },
  { id: 'denebola', nameKo: '데네볼라', nameEn: 'Denebola (β Leo)', constellationId: 'leo', ra: 11.8177, dec: 14.5721, mag: 2.14, bv: 0.09, distanceLy: 36 },
  { id: 'algieba', nameKo: '알기에바', nameEn: 'Algieba (γ Leo)', constellationId: 'leo', ra: 10.3329, dec: 19.8415, mag: 2.08, bv: 1.15, distanceLy: 130 },
  { id: 'zosma', nameKo: '조스마', nameEn: 'Zosma (δ Leo)', constellationId: 'leo', ra: 11.2351, dec: 20.5237, mag: 2.56, bv: 0.12, distanceLy: 58 },
  { id: 'chertan', nameKo: '체르탄', nameEn: 'Chertan (θ Leo)', constellationId: 'leo', ra: 11.2373, dec: 15.4296, mag: 3.34, bv: -0.01, distanceLy: 165 },
  { id: 'algenubi', nameKo: '알게누비', nameEn: 'Ras Elased (ε Leo)', constellationId: 'leo', ra: 9.7642, dec: 23.7743, mag: 2.98, bv: 0.80, distanceLy: 247 },
  { id: 'adhafera', nameKo: '아다페라', nameEn: 'Adhafera (ζ Leo)', constellationId: 'leo', ra: 10.2782, dec: 23.4173, mag: 3.44, bv: 0.31, distanceLy: 274 },
  { id: 'eta_leo', nameKo: '에타 사자자리', nameEn: 'η Leo', constellationId: 'leo', ra: 10.1222, dec: 16.7627, mag: 3.52, bv: -0.03, distanceLy: 1270 },

  // === 처녀자리 (Virgo) ===
  { id: 'spica', nameKo: '스피카', nameEn: 'Spica (α Vir)', constellationId: 'vir', ra: 13.4199, dec: -11.1613, mag: 0.97, bv: -0.23, distanceLy: 250, description: '처녀가 들고 있는 보리 이삭 끝에 빛나는 청백색 일등성으로 봄의 대삼각형을 이룹니다.' },
  { id: 'porrima', nameKo: '포리마', nameEn: 'Porrima (γ Vir)', constellationId: 'vir', ra: 12.6943, dec: -1.4494, mag: 2.74, bv: 0.36, distanceLy: 38 },
  { id: 'vindemiatrix', nameKo: '빈데미아트릭스', nameEn: 'Vindemiatrix (ε Vir)', constellationId: 'vir', ra: 13.0363, dec: 10.9591, mag: 2.83, bv: 0.94, distanceLy: 110 },
  { id: 'heze', nameKo: '헤제', nameEn: 'Heze (ζ Vir)', constellationId: 'vir', ra: 13.5782, dec: -0.5958, mag: 3.37, bv: 0.11, distanceLy: 74 },
  { id: 'auva', nameKo: '아우바', nameEn: 'Minelauva (δ Vir)', constellationId: 'vir', ra: 12.9267, dec: 3.3975, mag: 3.38, bv: 1.58, distanceLy: 198 },
  { id: 'zavijava', nameKo: '자비자바', nameEn: 'Zavijava (β Vir)', constellationId: 'vir', ra: 11.8449, dec: 1.7647, mag: 3.61, bv: 0.55, distanceLy: 36 },

  // === 목동자리 (Boötes) ===
  { id: 'arcturus', nameKo: '아크투루스', nameEn: 'Arcturus (α Boo)', constellationId: 'boo', ra: 14.2610, dec: 19.1824, mag: -0.05, bv: 1.23, distanceLy: 37, description: '북반구 하늘에서 가장 밝은 주황색 거성으로, 북두칠성 손잡이 곡선을 따라가면 가장 먼저 만나는 봄의 일등성입니다.' },
  { id: 'izar', nameKo: '이자르', nameEn: 'Izar (ε Boo)', constellationId: 'boo', ra: 14.7498, dec: 27.0742, mag: 2.37, bv: 0.97, distanceLy: 203 },
  { id: 'muphrid', nameKo: '무프리드', nameEn: 'Muphrid (η Boo)', constellationId: 'boo', ra: 13.9114, dec: 18.3977, mag: 2.68, bv: 0.58, distanceLy: 37 },
  { id: 'seginus', nameKo: '세기누스', nameEn: 'Seginus (γ Boo)', constellationId: 'boo', ra: 14.5349, dec: 38.3082, mag: 3.03, bv: 0.19, distanceLy: 86 },
  { id: 'nekkar', nameKo: '네카르', nameEn: 'Nekkar (β Boo)', constellationId: 'boo', ra: 15.0322, dec: 40.3906, mag: 3.50, bv: 0.95, distanceLy: 225 },
  { id: 'delta_boo', nameKo: '델타 목동자리', nameEn: 'δ Boo', constellationId: 'boo', ra: 15.2583, dec: 33.3148, mag: 3.47, bv: 0.95, distanceLy: 121 },

  // === 북쪽왕관자리 (Corona Borealis) ===
  { id: 'alphecca', nameKo: '알페카', nameEn: 'Alphecca (α CrB)', constellationId: 'crb', ra: 15.5781, dec: 26.7147, mag: 2.23, bv: -0.02, distanceLy: 75, description: '아리마네스의 왕관 한가운데 박힌 진주처럼 빛나는 별입니다.' },
  { id: 'nusakan', nameKo: '누사칸', nameEn: 'Nusakan (β CrB)', constellationId: 'crb', ra: 15.4638, dec: 29.1057, mag: 3.68, bv: 0.28, distanceLy: 112 },
  { id: 'gamma_crb', nameKo: '감마 왕관자리', nameEn: 'γ CrB', constellationId: 'crb', ra: 15.7124, dec: 26.2956, mag: 3.84, bv: 0.00, distanceLy: 146 },
  { id: 'theta_crb', nameKo: '세타 왕관자리', nameEn: 'θ CrB', constellationId: 'crb', ra: 15.5481, dec: 31.3591, mag: 4.14, bv: -0.13, distanceLy: 370 },

  // === 거문고자리 (Lyra) ===
  { id: 'vega', nameKo: '베가 (직녀성)', nameEn: 'Vega (α Lyr)', constellationId: 'lyr', ra: 18.6156, dec: 38.7837, mag: 0.03, bv: 0.00, distanceLy: 25, description: '칠월칠석 전설 속 직녀성으로 잘 알려진 여름의 대삼각형 대표 0등성이며, 천문학에서 밝기 0등급의 기준이 된 별입니다.' },
  { id: 'sheliak', nameKo: '셸리아크', nameEn: 'Sheliak (β Lyr)', constellationId: 'lyr', ra: 18.8347, dec: 33.3627, mag: 3.52, bv: 0.00, distanceLy: 960 },
  { id: 'sulafat', nameKo: '술라파트', nameEn: 'Sulafat (γ Lyr)', constellationId: 'lyr', ra: 18.9823, dec: 32.6896, mag: 3.24, bv: -0.05, distanceLy: 620 },
  { id: 'delta_lyr', nameKo: '델타 거문고', nameEn: 'δ² Lyr', constellationId: 'lyr', ra: 18.9083, dec: 36.8986, mag: 4.22, bv: 1.67, distanceLy: 750 },
  { id: 'zeta_lyr', nameKo: '제타 거문고', nameEn: 'ζ¹ Lyr', constellationId: 'lyr', ra: 18.7462, dec: 37.6051, mag: 4.34, bv: 0.19, distanceLy: 152 },

  // === 백조자리 (Cygnus) ===
  { id: 'deneb', nameKo: '데네브', nameEn: 'Deneb (α Cyg)', constellationId: 'cyg', ra: 20.6905, dec: 45.2803, mag: 1.25, bv: 0.09, distanceLy: 2600, description: '백조의 꼬리에 위치한 초거성으로, 태양보다 약 20만 배 밝아 매우 먼 거리에서도 일등성으로 빛납니다.' },
  { id: 'sadr', nameKo: '사드르', nameEn: 'Sadr (γ Cyg)', constellationId: 'cyg', ra: 20.3705, dec: 40.2567, mag: 2.23, bv: 0.67, distanceLy: 1800 },
  { id: 'albireo', nameKo: '알비레오', nameEn: 'Albireo (β Cyg)', constellationId: 'cyg', ra: 19.5120, dec: 27.9597, mag: 3.08, bv: 1.13, distanceLy: 430, description: '백조의 부리에 위치하며 황금색과 사파이어색 대비가 가장 아름다운 밤하늘 최고의 이중성입니다.' },
  { id: 'gienah_cyg', nameKo: '기나 (백조 날개)', nameEn: 'Aljanah (ε Cyg)', constellationId: 'cyg', ra: 20.7702, dec: 33.9703, mag: 2.48, bv: 1.03, distanceLy: 73 },
  { id: 'delta_cyg', nameKo: '델타 백조자리', nameEn: 'Fawaris (δ Cyg)', constellationId: 'cyg', ra: 19.7496, dec: 45.1308, mag: 2.87, bv: -0.03, distanceLy: 165 },

  // === 독수리자리 (Aquila) ===
  { id: 'altair', nameKo: '알타이르 (견우성)', nameEn: 'Altair (α Aql)', constellationId: 'aql', ra: 19.8464, dec: 8.8683, mag: 0.76, bv: 0.22, distanceLy: 16.7, description: '은하수를 사이에 두고 직녀성(베가)과 마주 보는 견우성으로, 매우 빠른 자전 때문에 납작하게 찌그러진 별입니다.' },
  { id: 'tarazed', nameKo: '타라제드', nameEn: 'Tarazed (γ Aql)', constellationId: 'aql', ra: 19.7710, dec: 10.6133, mag: 2.72, bv: 1.52, distanceLy: 395 },
  { id: 'alshain', nameKo: '알샤인', nameEn: 'Alshain (β Aql)', constellationId: 'aql', ra: 19.9219, dec: 6.4068, mag: 3.71, bv: 0.86, distanceLy: 44.7 },
  { id: 'zeta_aql', nameKo: '오카브', nameEn: 'Okab (ζ Aql)', constellationId: 'aql', ra: 19.0902, dec: 13.8635, mag: 2.99, bv: 0.01, distanceLy: 83 },
  { id: 'theta_aql', nameKo: '세타 독수리', nameEn: 'θ Aql', constellationId: 'aql', ra: 20.1884, dec: -0.8214, mag: 3.23, bv: -0.07, distanceLy: 286 },
  { id: 'delta_aql', nameKo: '델타 독수리', nameEn: 'δ Aql', constellationId: 'aql', ra: 19.4249, dec: 3.1148, mag: 3.36, bv: 0.32, distanceLy: 50 },

  // === 전갈자리 (Scorpius) ===
  { id: 'antares', nameKo: '안타레스', nameEn: 'Antares (α Sco)', constellationId: 'sco', ra: 16.4901, dec: -26.4320, mag: 1.06, bv: 1.83, distanceLy: 550, description: '전갈의 심장에서 화성과 경쟁하듯 강렬한 붉은빛을 뿜어내는 거대한 적색초거성입니다.' },
  { id: 'shaula', nameKo: '샤울라', nameEn: 'Shaula (λ Sco)', constellationId: 'sco', ra: 17.5602, dec: -37.1038, mag: 1.62, bv: -0.22, distanceLy: 570 },
  { id: 'sargas', nameKo: '사르가스', nameEn: 'Sargas (θ Sco)', constellationId: 'sco', ra: 17.6219, dec: -42.9978, mag: 1.87, bv: 0.40, distanceLy: 300 },
  { id: 'dschubba', nameKo: '드슈바', nameEn: 'Dschubba (δ Sco)', constellationId: 'sco', ra: 16.0056, dec: -22.6217, mag: 2.32, bv: -0.12, distanceLy: 440 },
  { id: 'acrab', nameKo: '아크라브', nameEn: 'Acrab (β¹ Sco)', constellationId: 'sco', ra: 16.0906, dec: -19.8055, mag: 2.62, bv: -0.07, distanceLy: 400 },
  { id: 'larawag', nameKo: '라라와그', nameEn: 'Larawag (ε Sco)', constellationId: 'sco', ra: 16.8361, dec: -34.2932, mag: 2.29, bv: 1.15, distanceLy: 64 },
  { id: 'kappa_sco', nameKo: '기르타브', nameEn: 'κ Sco', constellationId: 'sco', ra: 17.7083, dec: -39.0300, mag: 2.41, bv: -0.22, distanceLy: 480 },

  // === 궁수자리 (Sagittarius) ===
  { id: 'kaus_aus', nameKo: '카우스 오스트랄리스', nameEn: 'Kaus Australis (ε Sgr)', constellationId: 'sgr', ra: 18.4029, dec: -34.3846, mag: 1.85, bv: -0.03, distanceLy: 143 },
  { id: 'nunki', nameKo: '눈키', nameEn: 'Nunki (σ Sgr)', constellationId: 'sgr', ra: 18.9211, dec: -26.2967, mag: 2.02, bv: -0.22, distanceLy: 228, description: '궁수자리 남두육성(주전자 손잡이)에서 가장 밝은 별입니다.' },
  { id: 'ascella', nameKo: '아스켈라', nameEn: 'Ascella (ζ Sgr)', constellationId: 'sgr', ra: 19.0435, dec: -29.8801, mag: 2.60, bv: 0.08, distanceLy: 88 },
  { id: 'kaus_med', nameKo: '카우스 메디아', nameEn: 'Kaus Media (δ Sgr)', constellationId: 'sgr', ra: 18.3499, dec: -29.8281, mag: 2.70, bv: 1.38, distanceLy: 348 },
  { id: 'kaus_bor', nameKo: '카우스 보레알리스', nameEn: 'Kaus Borealis (λ Sgr)', constellationId: 'sgr', ra: 18.4662, dec: -25.4217, mag: 2.81, bv: 1.04, distanceLy: 78 },
  { id: 'alnasl', nameKo: '알나슬', nameEn: 'Alnasl (γ² Sgr)', constellationId: 'sgr', ra: 18.0968, dec: -30.4241, mag: 2.99, bv: 1.00, distanceLy: 97 },
  { id: 'phi_sgr', nameKo: '파이 궁수자리', nameEn: 'φ Sgr', constellationId: 'sgr', ra: 18.7609, dec: -26.9908, mag: 3.17, bv: -0.11, distanceLy: 239 },
  { id: 'tau_sgr', nameKo: '타우 궁수자리', nameEn: 'τ Sgr', constellationId: 'sgr', ra: 19.1157, dec: -27.6704, mag: 3.32, bv: 1.19, distanceLy: 122 },

  // === 헤르쿨레스자리 (Hercules) ===
  { id: 'kornephoros', nameKo: '코르네포로스', nameEn: 'Kornephoros (β Her)', constellationId: 'her', ra: 16.5037, dec: 21.4896, mag: 2.77, bv: 0.94, distanceLy: 139 },
  { id: 'zeta_her', nameKo: '제타 헤르쿨레스', nameEn: 'ζ Her', constellationId: 'her', ra: 16.6881, dec: 31.6027, mag: 2.81, bv: 0.65, distanceLy: 35 },
  { id: 'eta_her', nameKo: '에타 헤르쿨레스', nameEn: 'η Her', constellationId: 'her', ra: 16.7147, dec: 38.9223, mag: 3.53, bv: 0.92, distanceLy: 112 },
  { id: 'pi_her', nameKo: '파이 헤르쿨레스', nameEn: 'π Her', constellationId: 'her', ra: 17.2508, dec: 36.8092, mag: 3.16, bv: 1.44, distanceLy: 377 },
  { id: 'eps_her', nameKo: '엡실론 헤르쿨레스', nameEn: 'ε Her', constellationId: 'her', ra: 17.0049, dec: 30.9264, mag: 3.92, bv: -0.01, distanceLy: 155 },
  { id: 'rasalgethi', nameKo: '라살게티', nameEn: 'Rasalgethi (α¹ Her)', constellationId: 'her', ra: 17.2441, dec: 14.3903, mag: 3.08, bv: 1.44, distanceLy: 360 },

  // === 땅꾼자리 (Ophiuchus) ===
  { id: 'rasalhague', nameKo: '라살하그', nameEn: 'Rasalhague (α Oph)', constellationId: 'oph', ra: 17.5822, dec: 12.5600, mag: 2.08, bv: 0.15, distanceLy: 48.6 },
  { id: 'sabik', nameKo: '사비크', nameEn: 'Sabik (η Oph)', constellationId: 'oph', ra: 17.1730, dec: -15.7249, mag: 2.43, bv: 0.06, distanceLy: 88 },
  { id: 'cebalrai', nameKo: '세발라이', nameEn: 'Cebalrai (β Oph)', constellationId: 'oph', ra: 17.7246, dec: 4.5673, mag: 2.77, bv: 1.16, distanceLy: 82 },
  { id: 'yed_prior', nameKo: '예드 프리오르', nameEn: 'Yed Prior (δ Oph)', constellationId: 'oph', ra: 16.2389, dec: -3.6943, mag: 2.74, bv: 1.58, distanceLy: 171 },
  { id: 'zeta_oph', nameKo: '제타 땅꾼자리', nameEn: 'ζ Oph', constellationId: 'oph', ra: 16.6193, dec: -10.5671, mag: 2.56, bv: 0.02, distanceLy: 366 },

  // === 까마귀자리 (Corvus) ===
  { id: 'gienah_crv', nameKo: '기나 (까마귀 날개)', nameEn: 'Gienah (γ Crv)', constellationId: 'crv', ra: 12.2634, dec: -17.5419, mag: 2.59, bv: -0.11, distanceLy: 154 },
  { id: 'kraz', nameKo: '크라즈', nameEn: 'Kraz (β Crv)', constellationId: 'crv', ra: 12.5733, dec: -23.3968, mag: 2.65, bv: 0.89, distanceLy: 146 },
  { id: 'algorab', nameKo: '알고라브', nameEn: 'Algorab (δ Crv)', constellationId: 'crv', ra: 12.4977, dec: -16.5154, mag: 2.95, bv: -0.05, distanceLy: 87 },
  { id: 'minkar', nameKo: '민카르', nameEn: 'Minkar (ε Crv)', constellationId: 'crv', ra: 12.1688, dec: -22.6198, mag: 3.00, bv: 1.33, distanceLy: 318 },

  // === 바다뱀자리 (Hydra) ===
  { id: 'alphard', nameKo: '알파드', nameEn: 'Alphard (α Hya)', constellationId: 'hya', ra: 9.4598, dec: -8.6586, mag: 1.98, bv: 1.44, distanceLy: 177, description: '고독한 자라는 뜻으로 봄철 바다뱀자리의 심장에서 외롭게 빛나는 주황색 별입니다.' },
  { id: 'zeta_hya', nameKo: '제타 바다뱀', nameEn: 'ζ Hya', constellationId: 'hya', ra: 8.9232, dec: 5.9456, mag: 3.11, bv: 1.00, distanceLy: 167 },
  { id: 'nu_hya', nameKo: '누 바다뱀', nameEn: 'ν Hya', constellationId: 'hya', ra: 10.8271, dec: -16.1936, mag: 3.11, bv: 1.25, distanceLy: 144 },
  { id: 'gamma_hya', nameKo: '감마 바다뱀', nameEn: 'γ Hya', constellationId: 'hya', ra: 13.3152, dec: -23.1715, mag: 3.00, bv: 0.92, distanceLy: 134 },

  // === 남십자자리 & 남반구 대표 별 (Crux, Centaurus, Carina, Eridanus) ===
  { id: 'acrux', nameKo: '아크룩스', nameEn: 'Acrux (α Cru)', constellationId: 'cru', ra: 12.4433, dec: -63.0991, mag: 0.76, bv: -0.24, distanceLy: 320, description: '남반구 항해자들의 길잡이인 남십자자리에서 가장 밝은 일등성입니다.' },
  { id: 'mimosa', nameKo: '미모사', nameEn: 'Mimosa (β Cru)', constellationId: 'cru', ra: 12.7953, dec: -59.6888, mag: 1.25, bv: -0.23, distanceLy: 280 },
  { id: 'gacrux', nameKo: '가크룩스', nameEn: 'Gacrux (γ Cru)', constellationId: 'cru', ra: 12.5194, dec: -57.1132, mag: 1.63, bv: 1.59, distanceLy: 88 },
  { id: 'imai', nameKo: '이마이', nameEn: 'Imai (δ Cru)', constellationId: 'cru', ra: 12.2524, dec: -58.7489, mag: 2.80, bv: -0.23, distanceLy: 345 },

  { id: 'rigil_kent', nameKo: '알파 센타우리 (리길 켄타우루스)', nameEn: 'Rigil Kentaurus (α Cen)', constellationId: 'cen', ra: 14.6601, dec: -60.8340, mag: -0.27, bv: 0.71, distanceLy: 4.37, description: '태양계에서 가장 가까운 항성계(4.37광년)로 밤하늘 세 번째로 밝은 별입니다.' },
  { id: 'hadar', nameKo: '하다르', nameEn: 'Hadar (β Cen)', constellationId: 'cen', ra: 14.0637, dec: -60.3730, mag: 0.61, bv: -0.23, distanceLy: 390 },
  { id: 'menkent', nameKo: '멘켄트', nameEn: 'Menkent (θ Cen)', constellationId: 'cen', ra: 14.1114, dec: -36.3700, mag: 2.06, bv: 1.01, distanceLy: 58.8 },

  { id: 'canopus', nameKo: '카노푸스 (노인성)', nameEn: 'Canopus (α Car)', constellationId: 'car', ra: 6.3992, dec: -52.6957, mag: -0.74, bv: 0.15, distanceLy: 310, description: '시리우스 다음으로 밤하늘에서 두 번째로 밝은 별입니다. 한국 남부 지방(제주도 등) 남쪽 지평선 바로 위에서 무병장수를 기원하는 노인성으로 관측됩니다.' },
  { id: 'miaplacidus', nameKo: '미아플라시두스', nameEn: 'Miaplacidus (β Car)', constellationId: 'car', ra: 9.2200, dec: -69.7172, mag: 1.68, bv: 0.00, distanceLy: 113 },
  { id: 'avior', nameKo: '아비오르', nameEn: 'Avior (ε Car)', constellationId: 'car', ra: 8.3752, dec: -59.5095, mag: 1.86, bv: 1.27, distanceLy: 610 },

  { id: 'achernar', nameKo: '아케르나르', nameEn: 'Achernar (α Eri)', constellationId: 'eri', ra: 1.6286, dec: -57.2368, mag: 0.46, bv: -0.16, distanceLy: 139 },
  { id: 'cursa', nameKo: '쿠르사', nameEn: 'Cursa (β Eri)', constellationId: 'eri', ra: 5.1308, dec: -5.0864, mag: 2.79, bv: 0.13, distanceLy: 89 },
  { id: 'zaurak', nameKo: '자우라크', nameEn: 'Zaurak (γ Eri)', constellationId: 'eri', ra: 3.9672, dec: -13.5085, mag: 2.95, bv: 1.59, distanceLy: 203 },
  { id: 'acamar', nameKo: '아카마르', nameEn: 'Acamar (θ¹ Eri)', constellationId: 'eri', ra: 2.9710, dec: -40.3047, mag: 2.88, bv: 0.14, distanceLy: 161 },
];

/**
 * Generate a deterministic set of fainter natural background stars (mag 3.8..5.6)
 * evenly distributed across the celestial sphere with extra density along the Milky Way plane
 * so that planetarium and AR views look rich and realistic without altering constellation stars.
 */
function generateAmbientFieldStars(count: number): StarEntry[] {
  const result: StarEntry[] = [];
  let seed = 421987;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const isMilkyWay = nextRand() < 0.36;
    let ra: number;
    let dec: number;

    if (isMilkyWay) {
      // Sample along galactic plane and roughly convert to equatorial
      const l = nextRand() * Math.PI * 2;
      const b = (nextRand() + nextRand() - 1) * 0.24; // +-14 deg
      // Galactic pole in J2000: alphaG=192.86 deg, deltaG=27.13 deg
      const sinB = Math.sin(b);
      const cosB = Math.cos(b);
      const dG = (27.1283 * Math.PI) / 180;
      const aG = (192.8595 * Math.PI) / 180;
      const lNCP = (122.9319 * Math.PI) / 180;
      const sinDec = sinB * Math.sin(dG) + cosB * Math.cos(dG) * Math.cos(lNCP - l);
      const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));
      const y = cosB * Math.sin(lNCP - l);
      const x = cosB * Math.sin(dG) * Math.cos(lNCP - l) - sinB * Math.cos(dG);
      let raRad = Math.atan2(y, x) + aG;
      if (raRad < 0) raRad += Math.PI * 2;
      if (raRad >= Math.PI * 2) raRad -= Math.PI * 2;
      ra = (raRad * 12) / Math.PI;
      dec = (decRad * 180) / Math.PI;
    } else {
      ra = nextRand() * 24;
      const u = nextRand() * 2 - 1;
      dec = (Math.asin(u) * 180) / Math.PI;
    }

    const mag = 3.85 + Math.pow(nextRand(), 0.72) * 1.75; // 3.85 to 5.60
    const bv = -0.15 + nextRand() * 1.65;
    result.push({
      id: `bg_${i}`,
      nameKo: '',
      nameEn: '',
      constellationId: '',
      ra,
      dec,
      mag,
      bv,
    });
  }
  return result;
}

export const AMBIENT_STARS: StarEntry[] = generateAmbientFieldStars(680);

export const ALL_STARS: StarEntry[] = [...NAMED_STARS, ...AMBIENT_STARS];

export const STAR_BY_ID: Record<string, StarEntry> = Object.fromEntries(
  NAMED_STARS.map((s) => [s.id, s])
);

/** Convert B-V color index to realistic stellar RGB string */
export function bvToStarColor(bv: number, nightVisionRed = false): string {
  if (nightVisionRed) {
    return '#ff4545';
  }
  if (bv < -0.1) return '#a8c8ff'; // Blue-white O/B
  if (bv < 0.15) return '#dbe8ff'; // White-blue A
  if (bv < 0.45) return '#f8f9ff'; // Pure white F
  if (bv < 0.85) return '#fff2cc'; // Yellow-white G
  if (bv < 1.35) return '#ffd296'; // Orange K
  return '#ff9e6e'; // Red-orange M
}
