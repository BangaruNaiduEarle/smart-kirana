import { useStore } from '../../context/StoreContext'

/** Uploaded image if present, otherwise the product emoji on the category tint. */
export default function ProductImage({ product, className = '', emojiClass = 'text-5xl' }) {
  const { categories } = useStore()
  const bg = categories.find((c) => c.id === product.categoryId)?.color || '#f2f4f7'
  return (
    <div className={`grid place-items-center overflow-hidden ${className}`} style={{ backgroundColor: bg }}>
      {product.image ? (
        <img src={product.image} alt={product.name} className="size-full object-cover" loading="lazy" />
      ) : (
        <span className={`${emojiClass} leading-none select-none`} role="img" aria-label={product.name}>
          {product.emoji || '🛍️'}
        </span>
      )}
    </div>
  )
}
