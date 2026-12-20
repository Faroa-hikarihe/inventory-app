import { useState } from 'react'

function StockControl({ product, onDone, onError }) {
  const [quantity, setQuantity] = useState(1)

  async function handleRecord(type) {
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
      onError('その物品は、見つかりませんでした')
    } else {
      onError('記録できませんでした')
    }
  }

  return (
    <div className="stock-control">
      <input
        type="number"
        min="1"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
      />
      <div className="stack-buttons">
        <button onClick={() => handleRecord('IN')}>入庫</button>
        <button onClick={() => handleRecord('OUT')}>出庫</button>
      </div>
    </div>
  )
}

export default StockControl