import { useEffect, useState } from 'react'

function ProductForm({ onRegistered }) {
  const [suppliers, setSuppliers] = useState([])
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    productCode: '',
    productName: '',
    stockQuantity: '',
    reorderPoint: '',
    supplierId: '',
  })

  useEffect(() => {
    fetch('/api/suppliers')
      .then((res) => res.json())
      .then((data) => setSuppliers(data))
      .catch(() => setMessage('仕入先を取得できませんでした'))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productCode: form.productCode,
        productName: form.productName,
        stockQuantity: Number(form.stockQuantity),
        reorderPoint: Number(form.reorderPoint),
        supplierId: Number(form.supplierId),
      }),
    })
    if (res.status === 201) {
      onRegistered()
    } else if (res.status === 409) {
      setMessage('その商品コードは、すでに登録されています')
    } else if (res.status === 400) {
      setMessage('入力内容を確認してください')
    } else {
      setMessage('登録できませんでした')
    }
  }

  return (
    <div>
      <h2>商品登録</h2>
      {message && <p className="error">{message}</p>}
      <form onSubmit={handleSubmit}>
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
        <button type="submit">登録する</button>
      </form>
    </div>
  )
}

export default ProductForm