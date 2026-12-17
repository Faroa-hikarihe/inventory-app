import { useState } from 'react'
import ProductList from './ProductList.jsx'
import ProductForm from './ProductForm.jsx'
import './App.css'

function App() {
  const [page, setPage] = useState('list')
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')

  function showList(text = '') {
    setEditing(null)
    setNotice(text)
    setPage('list')
  }

  function showNew() {
    setEditing(null)
    setNotice('')
    setPage('form')
  }

  function showEdit(product) {
    setEditing(product)
    setNotice('')
    setPage('form')
  }

  return (
    <div className="container">
      <h1>在庫管理</h1>
      <nav>
        <button onClick={() => showList()}>商品一覧</button>
        <button onClick={showNew}>商品登録</button>
      </nav>
      {page === 'list'
        ? <ProductList onEdit={showEdit} notice={notice} onNotice={setNotice} />
        : <ProductForm
            key={editing ? editing.productId : 'new'}
            product={editing}
            onRegistered={showList} />}
    </div>
  )
}

export default App