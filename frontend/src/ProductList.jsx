import { useEffect, useState } from 'react'
import StockControl from './StockControl.jsx'

function ProductList({ onEdit, notice, onNotice }) {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [onlyReorder, setOnlyReorder] = useState(false)

  async function loadProducts() {
    try {
      const res = await fetch('/api/products')
      if (!res.ok) throw new Error('failed')
      setProducts(await res.json())
      setError('')
    } catch (e) {
      setError('商品一覧を取得できませんでした')
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  async function handleDelete(product) {
    if (!window.confirm(`「${product.productName}」を削除しますか?`)) {
      return
    }
    const res = await fetch(`/api/products/${product.productId}`, { method: 'DELETE' })
    if (res.ok) {
      onNotice(`「${product.productName}」を削除しました`)
      loadProducts()
    } else {
      onNotice('')
      setError('削除できませんでした')
    }
  }

  const visibleProducts = onlyReorder
    ? products.filter((p) => p.needsReorder)
    : products

  return (
    <div>
      <h2>商品一覧</h2>
      {error && <p className="error">{error}</p>}
     {notice && <p className={notice.includes('削除') ? 'notice notice-delete' : 'notice'}>{notice}</p>}
      <label>
        <input
          type="checkbox"
          checked={onlyReorder}
          onChange={(e) => setOnlyReorder(e.target.checked)}
        />
        要発注だけ表示
      </label>
      {visibleProducts.length === 0 && <p>該当する商品はありません</p>}
      <table>
        <thead>
          <tr>
            <th>商品コード</th>
            <th>商品名</th>
            <th>仕入先</th>
            <th>在庫数</th>
            <th>発注点</th>
            <th>入出庫</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {visibleProducts.map((p) => (
            <tr key={p.productId} className={p.needsReorder ? 'alert' : ''}>
              <td>{p.productCode}</td>
              <td>
                {p.productName}
                {p.needsReorder && <span className="badge">要発注</span>}
              </td>
              <td>{p.supplierName}</td>
              <td>{p.stockQuantity}</td>
              <td>{p.reorderPoint}</td>
              <td>
                <StockControl
                  product={p}
                  onDone={(text) => {
                    onNotice(text)
                    loadProducts()
                  }}
                  onError={(text) => {
                    onNotice('')
                    setError(text)
                  }}
                />
              </td>
              <td>
                <button onClick={() => onEdit(p)}>編集</button>
                <button className="danger" onClick={() => handleDelete(p)}>削除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProductList