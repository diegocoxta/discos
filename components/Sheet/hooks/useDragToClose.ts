import { useEffect } from "react";

const HANDLE_HEIGHT = 64;
const VELOCITY_WINDOW = 100;
const PROJECTION = 500;
const CLOSE_RATIO = 0.4;

type Sample = { y: number; time: number };

type Drag = {
  x: number;
  y: number;
  height: number;
  active: boolean;
  samples: Sample[];
};

function getVelocity(samples: Sample[], now: number) {
  const recent = samples.filter(({ time }) => now - time < VELOCITY_WINDOW);
  const first = recent.at(0);
  const last = recent.at(-1);

  if (!first || !last || first === last) return 0;

  return (last.y - first.y) / (now - first.time);
}

export default function useDragToClose(
  ref: React.RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!ref.current) return;

    const sheet = ref.current;

    let drag: Drag | null = null;

    function release() {
      drag = null;
      sheet.removeAttribute("data-dragging");
      sheet.style.removeProperty("--drag-offset");
      sheet.style.removeProperty("--drag-progress");
    }

    function onTouchStart(event: TouchEvent) {
      release();

      const height = sheet.offsetHeight;

      if (
        event.touches.length > 1 ||
        !height ||
        !sheet.matches(":popover-open")
      ) {
        return;
      }

      const { clientX, clientY } = event.touches[0];
      const onHandle =
        clientY - sheet.getBoundingClientRect().top < HANDLE_HEIGHT;

      if (sheet.scrollTop > 0 && !onHandle) return;

      drag = {
        x: clientX,
        y: clientY,
        height,
        active: false,
        samples: [{ y: clientY, time: event.timeStamp }],
      };
    }

    function onTouchMove(event: TouchEvent) {
      if (!drag) return;

      const { clientX, clientY } = event.touches[0];
      const distance = clientY - drag.y;

      if (!drag.active) {
        const sideways = Math.abs(clientX - drag.x);

        if (distance === 0 && sideways === 0) return;

        if (distance <= sideways || !event.cancelable) {
          drag = null;
          return;
        }

        drag.active = true;
        sheet.setAttribute("data-dragging", "");
      }

      event.preventDefault();

      const offset = Math.max(0, distance);

      drag.samples.push({ y: clientY, time: event.timeStamp });
      sheet.style.setProperty("--drag-offset", `${offset}px`);
      sheet.style.setProperty(
        "--drag-progress",
        `${Math.min(1, offset / drag.height)}`,
      );
    }

    function onTouchEnd(event: TouchEvent) {
      if (!drag?.active) {
        drag = null;
        return;
      }

      const distance = event.changedTouches[0].clientY - drag.y;
      const velocity = getVelocity(drag.samples, event.timeStamp);
      const shouldClose =
        distance + velocity * PROJECTION > drag.height * CLOSE_RATIO;

      release();

      if (shouldClose) sheet.hidePopover();
    }

    sheet.addEventListener("touchstart", onTouchStart, { passive: true });
    sheet.addEventListener("touchmove", onTouchMove, { passive: false });
    sheet.addEventListener("touchend", onTouchEnd);
    sheet.addEventListener("touchcancel", release);

    return () => {
      sheet.removeEventListener("touchstart", onTouchStart);
      sheet.removeEventListener("touchmove", onTouchMove);
      sheet.removeEventListener("touchend", onTouchEnd);
      sheet.removeEventListener("touchcancel", release);
    };
  }, [ref]);
}
