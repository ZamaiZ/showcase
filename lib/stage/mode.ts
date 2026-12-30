/** Areia só quando dá para ver e quem visita não pediu menos movimento. */
export function chooseMode({
  reducedMotion,
  webgl2,
  height,
}: {
  reducedMotion: boolean
  webgl2: boolean
  height: number
}): "sand" | "static" {
  return reducedMotion || !webgl2 || height < 560 ? "static" : "sand"
}
