import type { Layer } from "@/lib/portfolio-data"
import type { Frame } from "@/lib/stage/geometry"

/** Legendas presas ao canto direito de cada camada. Só desenho: a lista lida em voz alta é a `ol.layers` da seção. */
export function Callouts({ layers, frames }: { layers: Layer[]; frames: Frame[] }) {
  return (
    <ul className="callouts" aria-hidden="true">
      {frames.map(({ origin, axisX }, index) => (
        <li key={layers[index].name} style={{ left: origin[0] + axisX[0], top: origin[1] + axisX[1] }}>
          <strong>
            0{index + 1} {layers[index].name}
          </strong>
          {layers[index].items.join(" · ")}
        </li>
      ))}
    </ul>
  )
}
