/** The ground each plot takes, [width, depth], by lineage; and by plot where a building is larger than its lineage's plot. */
export const SIZES: Record<string, [number, number]> = {
  home: [14, 18], cottage: [26, 14], merchant: [20, 24], worship: [26, 46], power: [44, 44], market: [22, 18], work: [36, 22], factory: [40, 28],
  crossing: [14, 30], culture: [34, 30], inn: [22, 22], station: [42, 24], chapel: [12, 18], farm: [46, 38],
  superstore: [76, 62], 'retail-park': [72, 56], 'distribution-centre': [72, 60],
};
