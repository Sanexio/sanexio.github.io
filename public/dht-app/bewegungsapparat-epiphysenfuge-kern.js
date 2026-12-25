export const LAB_ID = 'bewegungsapparat-epiphysenfuge';
export const CELL_RANGE = [9, 27];
export const CYCLE_HOURS = 54;
export const TERMINAL_HEIGHT = 38.5;

export function growthPlateValues([cells, cycle = CYCLE_HOURS, height = TERMINAL_HEIGHT]) {
  if (
    !Number.isInteger(cells) || cells < CELL_RANGE[0] || cells > CELL_RANGE[1]
    || cycle !== CYCLE_HOURS || height !== TERMINAL_HEIGHT
  ) return null;

  const turnover = cells * 24 / cycle;
  return { turnover, growth: turnover * height };
}
