import { useState } from 'react'
import ProductList from './ProductList.jsx'
import ProductForm from './ProductForm.jsx'
import './App.css'

function App() {
  const [page, setPage] = useState('list')
  const [editing, setEditing] = useState(null)

  function showList() {
    setEditing(null)
    setPage('list')
  }

  function showNew() {
    setEditing(null)
    setPage('form')
  }

  function showEdit(product) {
    setEditing(product)
    setPage('form')
  }

  return (
    <div className="container">
      <h1>在庫管理</h1>
      <nav>
        <button onClick={showList}>商品一覧</button>
        <button onClick={showNew}>商品登録</button>
      </nav>
      {page === 'list'
        ? <ProductList onEdit={showEdit} />
        : <ProductForm
            key={editing ? editing.productId : 'new'}
            product={editing}
            onRegistered={showList} />}
    </div>
  )
}

export default App