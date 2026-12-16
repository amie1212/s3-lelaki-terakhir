import { MinusIcon, PlusIcon, TrashIcon } from './Icons.jsx'

// One row in the cart. It shows data and reports clicks upward; it owns no state.
function CartItem({ line, onChangeQty, onRemove }) {
  const { item, qty } = line

  return (
    <li className="cart-line">
      <div>
        <p className="cart-name">{item.name}</p>
        <p className="muted tabular">RM {Number(item.price).toFixed(2)} each</p>
      </div>
      <div className="qty">
        <button
          type="button"
          onClick={() => onChangeQty(item.id, -1)}
          aria-label={`Decrease quantity of ${item.name}`}
        >
          <MinusIcon size={14} />
        </button>
        <span>{qty}</span>
        <button
          type="button"
          onClick={() => onChangeQty(item.id, 1)}
          aria-label={`Increase quantity of ${item.name}`}
        >
          <PlusIcon size={14} />
        </button>
      </div>
      <p className="line-total">RM {(item.price * qty).toFixed(2)}</p>
      <button type="button" className="link danger" onClick={() => onRemove(item.id)}>
        <TrashIcon size={14} />
        Remove
      </button>
    </li>
  )
}

export default CartItem
