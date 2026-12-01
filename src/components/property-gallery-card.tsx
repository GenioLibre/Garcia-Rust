import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PropertyGalleryCard({ title, images }: { title: string; images: string[] }) {
  const [viewport, api] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  const update = useCallback(() => setSelected(api?.selectedScrollSnap() ?? 0), [api]);
  useEffect(() => {
    if (!api) return;
    update();
    api.on("select", update).on("reInit", update);
    return () => { api.off("select", update).off("reInit", update); };
  }, [api, update]);
  const multiple = images.length > 1;
  return (
    <article className="property-card" aria-label={title}>
      <div className="property-card-media" role="region" aria-label={"Fotografías de " + title} aria-roledescription={multiple ? "carrusel" : undefined}
        onKeyDown={(event) => {
          if (!multiple) return;
          if (event.key === "ArrowLeft") { event.preventDefault(); api?.scrollPrev(); }
          if (event.key === "ArrowRight") { event.preventDefault(); api?.scrollNext(); }
        }}>
        <div className="property-card-viewport" ref={viewport}>
          <div className="property-card-track">
            {images.map((src, index) => (
              <div className="property-card-slide" key={src} role="group" aria-label={(index + 1) + " de " + images.length} aria-hidden={index !== selected}>
                <a href={src} target="_blank" rel="noopener noreferrer" tabIndex={index === selected ? 0 : -1} aria-label={"Ampliar " + title + ", foto " + (index + 1) + " (nueva pestaña)"}>
                  <img src={src} alt={title + " de Garcia’s Tropical House, foto " + (index + 1)} loading="lazy" decoding="async" />
                </a>
              </div>
            ))}
          </div>
        </div>
        {multiple && <>
          <button type="button" className="property-card-prev" aria-label={"Foto anterior de " + title} onClick={() => api?.scrollPrev()}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="property-card-next" aria-label={"Foto siguiente de " + title} onClick={() => api?.scrollNext()}><ChevronRight aria-hidden="true" /></button>
        </>}
      </div>
      <div className="property-card-caption"><h3>{title}</h3><span aria-live="polite">{selected + 1} / {images.length}</span></div>
      {multiple && <div className="property-card-dots" aria-label={"Elegir foto de " + title}>
        {images.map((src, index) => <button key={src} type="button" aria-label={"Ver foto " + (index + 1) + " de " + title} aria-pressed={index === selected} onClick={() => api?.scrollTo(index)}><span /></button>)}
      </div>}
    </article>
  );
}
