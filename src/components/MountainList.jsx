
import MountainCard from "./MountainCard.jsx";

export default function MountainList({
  gunung,
  onHapus,
  onEdit,
  onDetail,
}) {
  if (gunung.length === 0) {
    return (
      <p className="empty-state">
        Belum ada data gunung yang tersedia.
      </p>
    );
  }

  return (
    <div className="mountain-grid">
      {gunung.map((item) => (
        <MountainCard
          key={item.id}
          gunung={item}
          onHapus={onHapus}
          onEdit={onEdit}
          onDetail={onDetail}
        />
      ))}
    </div>
  );
}
