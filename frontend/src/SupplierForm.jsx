import { useEffect, useState } from 'react'

function SupplierForm() {
  const [suppliers, setSuppliers] = useState([])
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  function loadSuppliers() {
    fetch('/api/suppliers')
      .then((res) => res.json())
      .then((data) => setSuppliers(data))
      .catch(() => setMessage('請求先を取得できませんでした'))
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
      setNotice(`請求先「${name.trim()}」を登録しました`)
      setName('')
      loadSuppliers()
    } else if (res.status === 409) {
      setMessage('その請求先名は、すでに登録されています')
    } else if (res.status === 400) {
      setMessage('請求先名を入力してください')
    } else {
      setMessage('登録できませんでした')
    }
  }

  function startEdit(supplier) {
    setMessage('')
    setNotice('')
    setEditingId(supplier.supplierId)
    setEditName(supplier.supplierName)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditName('')
  }

  async function handleUpdate(supplier) {
    setMessage('')
    setNotice('')
    if (editName.trim() === supplier.supplierName) {
      setNotice('変更はありませんでした')
      cancelEdit()
      return
    }
    const res = await fetch(`/api/suppliers/${supplier.supplierId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplierName: editName }),
    })
    if (res.ok) {
      setNotice(`請求先「${supplier.supplierName}」を「${editName.trim()}」に変更しました`)
      cancelEdit()
      loadSuppliers()
    } else if (res.status === 409) {
      setMessage('その請求先名は、すでに登録されています')
    } else if (res.status === 400) {
      setMessage('請求先名を入力してください')
    } else if (res.status === 404) {
      setMessage('その請求先は、見つかりませんでした')
    } else {
      setMessage('変更できませんでした')
    }
  }

  async function handleDelete(supplier) {
    if (!window.confirm(`請求先「${supplier.supplierName}」を削除しますか?`)) {
      return
    }
    setMessage('')
    setNotice('')
    const res = await fetch(`/api/suppliers/${supplier.supplierId}`, { method: 'DELETE' })
    if (res.ok) {
      setNotice(`請求先「${supplier.supplierName}」を削除しました`)
      cancelEdit()
      loadSuppliers()
    } else if (res.status === 409) {
      setMessage(`「${supplier.supplierName}」は、物品で使われているため、削除できません`)
    } else if (res.status === 404) {
      setMessage('その請求先は、見つかりませんでした')
    } else {
      setMessage('削除できませんでした')
    }
  }

  return (
    <div>
      <h2>請求先登録</h2>
      {notice && <p className={notice.includes('削除') ? 'notice notice-delete' : 'notice'}>{notice}</p>}
      {message && <p className="error">{message}</p>}
      <form onSubmit={handleSubmit} autoComplete="off">
        <label>請求先名
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <button type="submit">登録する</button>
      </form>
      <h3>登録済みの請求先</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {suppliers.map((s) => (
          <li
            key={s.supplierId}
            style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}
          >
            {editingId === s.supplierId ? (
              <>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  style={{ boxSizing: 'border-box', width: 176 }}
                />
                <button onClick={() => handleUpdate(s)}>保存</button>
                <button onClick={cancelEdit}>キャンセル</button>
              </>
            ) : (
              <>
                <span style={{ display: 'inline-block', minWidth: 176 }}>{s.supplierName}</span>
                <button onClick={() => startEdit(s)}>編集</button>
                <button className="danger" onClick={() => handleDelete(s)}>削除</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SupplierForm