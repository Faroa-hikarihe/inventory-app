import { useState } from 'react'
import ProductList from './ProductList.jsx'
import ProductForm from './ProductForm.jsx'
import SupplierForm from './SupplierForm.jsx'
import { List, CirclePlus, Truck } from 'lucide-react'
import './App.css'

function App() {
  const [page, setPage] = useState('list')
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [keyword, setKeyword] = useState('')

  function showList(text = '') {
    setEditing(null)
    setNotice(text)
    setKeyword('')
    setPage('list')
  }

  function showNew() {
    setEditing(null)
    setNotice('')
    setPage('form')
  }

  function showSupplier() {
    setEditing(null)
    setNotice('')
    setPage('supplier')
  }

  function showEdit(product) {
    setEditing(product)
    setNotice('')
    setPage('form')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>在庫管理</h1>
        {page === 'list' && (
          <div className="search-box">
            <input
              type="text"
              placeholder="物品名・物品コードで検索"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setNotice('')
              }}
            />
            {keyword !== '' && <button onClick={() => setKeyword('')}>クリア</button>}
          </div>
        )}
      </header>
      <div className="app-body">
        <nav className="sidebar">
          <button className={page === 'list' ? 'active' : ''} onClick={() => showList()}><List size={18} />物品一覧</button>
          <button className={page === 'form' ? 'active' : ''} onClick={showNew}><CirclePlus size={18} />物品登録</button>
          <button className={page === 'supplier' ? 'active' : ''} onClick={showSupplier}><Truck size={18} />請求先登録</button>
        </nav>
        <main className="main">
          {page === 'list' && (
            <ProductList
              onEdit={showEdit}
              notice={notice}
              onNotice={setNotice}
              keyword={keyword}
            />
          )}
          {page === 'form' && (
            <ProductForm
              key={editing ? editing.productId : 'new'}
              product={editing}
              onRegistered={showList}
            />
          )}
          {page === 'supplier' && <SupplierForm />}
        </main>
      </div>
    </div>
  )
}

export default App