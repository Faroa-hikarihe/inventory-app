import { useState } from 'react'
import ProductList from './ProductList.jsx'
import ProductForm from './ProductForm.jsx'
import './App.css'

function App() {
  const [page, setPage] = useState('list')

  return (
    <div className="container">
      <h1>在庫管理</h1>
      <nav>
        <button onClick={() => setPage('list')}>商品一覧</button>
        <button onClick={() => setPage('form')}>商品登録</button>
      </nav>
      {page === 'list'
        ? <ProductList />
        : <ProductForm onRegistered={() => setPage('list')} />}
    </div>
  )
}

export default App