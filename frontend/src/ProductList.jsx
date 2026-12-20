import { useEffect, useState } from 'react'
import StockControl from './StockControl.jsx'

function normalize(text) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
}

function ProductList({ onEdit, notice, onNotice, keyword }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [onlyReorder, setOnlyReorder] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [loaded, setLoaded] = useState(false)

  async function loadProducts() {
    try {
      const res = await fetch('/api/products')
      if (!res.ok) throw new Error('failed')
      setProducts(await res.json())
      setLoaded(true)
      setError('')
    } catch (e) {
      setError('物品一覧を取得できませんでした')
    }
  }

  async function loadCategories() {
    try {
      const res = await fetch('/api/categories')
      if (!res.ok) throw new Error('failed')
      setCategories(await res.json())
    } catch (e) {
      setError('カテゴリを取得できませんでした')
    }
  }

  useEffect(() => {
    loadProducts()
    loadCategories()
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

  async function handleMove(product, direction) {
    const res = await fetch(`/api/products/${product.productId}/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction }),
    })
    if (res.ok) {
      loadProducts()
    } else {
      onNotice('')
      setError('並び替えできませんでした')
    }
  }

  const reorderCount = products.filter((p) => p.needsReorder).length

  const word = normalize(keyword.trim())

  const visibleProducts = products.filter((p) => {
    if (onlyReorder && !p.needsReorder) {
      return false
    }
    if (categoryFilter !== '' && String(p.categoryId ?? 'none') !== categoryFilter) {
      return false
    }
    if (word === '') {
      return true
    }
    return (
      normalize(p.productName).includes(word) ||
      normalize(p.productCode).includes(word)
    )
  })

  const canMove = keyword.trim() === '' && !onlyReorder && categoryFilter === ''

  return (
    <div>
      <div className="list-head">
        <div className="list-title">
          <h2>物品一覧</h2>
          <span className={reorderCount > 0 ? 'reorder-count reorder-count-alert' : 'reorder-count'}>
            要発注 {reorderCount}件
          </span>
        </div>
        <div className="list-filters">
            <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              onNotice('')
            }}
          >
            <option value="">すべてのカテゴリ</option>
            {categories.map((c) => (
              <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
            ))}
            <option value="none">未分類</option>
          </select>
          <label>
            <input
              type="checkbox"
              checked={onlyReorder}
              onChange={(e) => {
                setOnlyReorder(e.target.checked)
                onNotice('')
              }}
            />
            要発注だけ表示
          </label>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="notice-area">
        {notice && <p className={notice.includes('削除') ? 'notice notice-delete' : 'notice'}>{notice}</p>}
        {loaded && !notice && visibleProducts.length === 0 && <p className="empty-message">該当する物品はありません</p>}
      </div> 

      <table>
        <thead>
          <tr>
            <th>物品コード</th>
            <th>物品名</th>
            <th>仕入先</th>
            <th>カテゴリ</th>
            <th>在庫数</th>
            <th>発注点</th>
            <th>入出庫</th>
            <th>操作</th>
            <th>並び</th>
          </tr>
        </thead>
        <tbody>
          {visibleProducts.map((p, index) => (
            <tr key={p.productId} className={p.needsReorder ? 'alert' : ''}>
              <td>{p.productCode}</td>
              <td>
                {p.productName}
                {p.needsReorder && <span className="badge">要発注</span>}
              </td>
              <td>{p.supplierName}</td>
              <td>{p.categoryName ?? '未分類'}</td>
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
                <div className="stack-buttons">
                  <button onClick={() => onEdit(p)}>編集</button>
                  <button className="danger" onClick={() => handleDelete(p)}>削除</button>
                </div>
              </td>
                <td>
                 <div className="move-buttons">
                   <button
                     disabled={!canMove || index === 0}
                     onClick={() => handleMove(p, 'UP')}
                   >▲</button>
                   <button
                     disabled={!canMove || index === visibleProducts.length - 1}
                     onClick={() => handleMove(p, 'DOWN')}
                   >▼</button>
                 </div>
                </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProductList