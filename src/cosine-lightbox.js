import { createElement, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';

const gallery = document.querySelector('.gallery');

function ScreenshotLightbox() {
  const [slide, setSlide] = useState(null);

  useEffect(() => {
    function openScreenshot(event) {
      const link = event.target.closest('figure a');
      if (!link || event.defaultPrevented || event.button !== 0 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const image = link.querySelector('img');
      event.preventDefault();
      setSlide({
        src: link.href,
        alt: image.alt,
        width: Number(image.getAttribute('width')),
        height: Number(image.getAttribute('height')),
      });
    }

    gallery.addEventListener('click', openScreenshot);
    return () => gallery.removeEventListener('click', openScreenshot);
  }, []);

  return createElement(Lightbox, {
    open: slide !== null,
    close: () => setSlide(null),
    slides: slide ? [slide] : [],
    controller: { closeOnBackdropClick: true },
    plugins: [Zoom],
  });
}

const mount = document.createElement('div');
document.body.append(mount);
createRoot(mount).render(createElement(ScreenshotLightbox));
