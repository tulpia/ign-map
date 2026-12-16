// Utils
import { ReactNode, useState } from "react";
import { Marker as MapLibreMarker, Popup } from "react-map-gl/maplibre";

interface CustomMarkerProps {
  position: [number, number]; // [lat, lng]
  active?: boolean;
  children?: ReactNode; // Contenu de la popup, ouverte au clic
  onMouseOver?: () => void;
  onMouseOut?: () => void;
  onClick?: () => void;
}

function Marker({
  position,
  active,
  children,
  onMouseOver,
  onMouseOut,
  onClick,
}: CustomMarkerProps) {
  const [latitude, longitude] = position;
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  return (
    <>
      <MapLibreMarker
        latitude={latitude}
        longitude={longitude}
        anchor="center"
        onClick={(event) => {
          event.originalEvent.stopPropagation();
          if (children) setIsPopupOpen(true);
          onClick?.();
        }}
      >
        <img
          src={active ? "/images/marker-active.png" : "/images/marker.png"}
          alt=""
          width={24}
          height={24}
          style={{ display: "block", cursor: "pointer" }}
          onMouseEnter={onMouseOver}
          onMouseLeave={onMouseOut}
        />
      </MapLibreMarker>

      {isPopupOpen && children && (
        <Popup
          latitude={latitude}
          longitude={longitude}
          offset={14}
          closeOnClick
          onClose={() => {
            setIsPopupOpen(false);
          }}
        >
          {children}
        </Popup>
      )}
    </>
  );
}

Marker.defaultProps = {
  active: false,
  children: undefined,
  onMouseOver: undefined,
  onMouseOut: undefined,
  onClick: undefined,
};

export default Marker;
