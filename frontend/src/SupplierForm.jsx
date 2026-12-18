import { useEffect, useState } from 'react'

function SupplierForm() {
  const [suppliers, setSuppliers] = useState([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')

  function loadSuppliers() {
    fetch('/api/suppliers')
      .then((res) => res.json())
      .then((data) => setSuppliers(data))
      .catch(() => setMessage('仕入先を取得できませんでした'))
  }

  useEffect(() => {
    loadSuppliers()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setNotice('')
    const res = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplierName: name }),
    })
    if (res.ok) {
      setNotice(`仕入先「${name.trim()}」を登録しました`)
      setName('')
      loadSuppliers()
    } else if (res.status === 409) {
      setMessage('その仕入先名は、すでに登録されています')
    } else if (res.status === 400) {
      setMessage('仕入先名を入力してください')
    } else {
      setMessage('登録できませんでした')
    }
  }

  return (
    <div>
      <h2>仕入先登録</h2>
      {notice && <p className="notice">{notice}</p>}
      {message && <p className="error">{message}</p>}
      <form onSubmit={handleSubmit}>
        <label>仕入先名
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <button type="submit">登録する</button>
      </form>
      <h3>登録済みの仕入先</h3>
      <ul>
        {suppliers.map((s) => (
          <li key={s.supplierId}>{s.supplierName}</li>
        ))}
      </ul>
    </div>
  )
}

export default SupplierForm
