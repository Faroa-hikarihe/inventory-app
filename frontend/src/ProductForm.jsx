import { useEffect, useState } from 'react'

function ProductForm({ product, onRegistered }) {
  const isEdit = product != null
  const [suppliers, setSuppliers] = useState([])
  const [categories, setCategories] = useState([])
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    productCode: isEdit ? product.productCode : '',
    productName: isEdit ? product.productName : '',
    stockQuantity: isEdit ? product.stockQuantity : '',
    reorderPoint: isEdit ? product.reorderPoint : '',
    supplierId: isEdit ? product.supplierId : '',
    categoryId: isEdit ? (product.categoryId ?? '') : '',
  })

  useEffect(() => {
    fetch('/api/suppliers')
      .then((res) => res.json())
      .then((data) => setSuppliers(data))
      .catch(() => setMessage('仕入先を取得できませんでした'))
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch(() => setMessage('カテゴリを取得できませんでした'))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const url = isEdit ? `/api/products/${product.productId}` : '/api/products'
    const res = await fetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productCode: form.productCode,
        productName: form.productName,
        stockQuantity: Number(form.stockQuantity),
        reorderPoint: Number(form.reorderPoint),
        supplierId: Number(form.supplierId),
        categoryId: form.categoryId === '' ? null : Number(form.categoryId),
      }),
    })
    if (res.ok) {
      onRegistered(`「${form.productName}」を${isEdit ? '更新' : '登録'}しました`)
    } else if (res.status === 409) {
      setMessage('その商品コードは、すでに登録されています')
    } else if (res.status === 400) {
      setMessage('入力内容を確認してください')
    } else if (res.status === 404) {
      setMessage('その商品は、見つかりませんでした')
    } else {
      setMessage(isEdit ? '更新できませんでした' : '登録できませんでした')
    }
  }

  return (
    <div>
      <h2>{isEdit ? '商品編集' : '商品登録'}</h2>
      {message && <p className="error">{message}</p>}
      <form onSubmit={handleSubmit} autoComplete="off">
        <label>商品コード
          <input name="productCode" value={form.productCode} onChange={handleChange} required />
        </label>
        <label>商品名
          <input name="productName" value={form.productName} onChange={handleChange} required />
        </label>
        <label>在庫数
          <input name="stockQuantity" type="number" min="0" value={form.stockQuantity} onChange={handleChange} required />
        </label>
        <label>発注点
          <input name="reorderPoint" type="number" min="0" value={form.reorderPoint} onChange={handleChange} required />
        </label>
        <label>仕入先
          <select name="supplierId" value={form.supplierId} onChange={handleChange} required>
            <option value="">選んでください</option>
            {suppliers.map((s) => (
              <option key={s.supplierId} value={s.supplierId}>{s.supplierName}</option>
            ))}
          </select>
        </label>
        <label>カテゴリ
          <select name="categoryId" value={form.categoryId} onChange={handleChange}>
            <option value="">未分類</option>
            {categories.map((c) => (
              <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
            ))}
          </select>
        </label>
        <button type="submit">{isEdit ? '更新する' : '登録する'}</button>
      </form>
    </div>
  )
}

export default ProductForm