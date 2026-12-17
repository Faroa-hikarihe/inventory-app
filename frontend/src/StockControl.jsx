import { useState } from 'react'

function StockControl({ product, onDone, onError }) {
  const [type, setType] = useState('IN')
  const [quantity, setQuantity] = useState(1)

  async function handleRecord() {
    const res = await fetch(`/api/products/${product.productId}/stock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, quantity: Number(quantity) }),
    })
    if (res.ok) {
    onDone(`「${product.productName}」を${type === 'IN' ? '入庫' : '出庫'}しました(${quantity}個)`)
    } else if (res.status === 409) {
      onError(`「${product.productName}」は、在庫が足りません`)
    } else if (res.status === 400) {
      onError('数量は、1以上の数字を入れてください')
    } else if (res.status === 404) {
      onError('その商品は、見つかりませんでした')
    } else {
      onError('記録できませんでした')
    }
  }

  return (
    <div className="stock-control">
      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option value="IN">入庫</option>
        <option value="OUT">出庫</option>
      </select>
      <input
        type="number"
        min="1"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
      />
      <button onClick={handleRecord}>記録する</button>
    </div>
  )
}

export default StockControl
