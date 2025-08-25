import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import DashBoard from './pages/DashBoard'
import Layout from './pages/Layout'
import WriteArticle from './pages/WriteArticle'
import BlogTitles from './pages/BlogTitles'
import RemoveBackground from './pages/RemoveBackground'
import RemoveObject from './pages/RemoveObject'
import ReviewResume from './pages/ReviewResume'
import Community  from './pages/Community'
import GenerateImages from './pages/GenerateImages'
import { useAuth } from '@clerk/clerk-react'
import { useEffect } from 'react'
import {Toaster} from 'react-hot-toast'

const App = () => {
// creating token
  const {getToken} = useAuth();
  useEffect(()=>{
    getToken().then((token)=>console.log(token));
  },[])

  return (
    <div>
      <Toaster/>
      <Routes>
        <Route path='/' element={<Home />} />
        
        {/* Nested route for /ai and its children */}
        <Route path='/ai' element={<Layout />}>
          <Route index element={<DashBoard />} /> {/* shows at /ai */}
          <Route path='write-article' element={<WriteArticle />} /> {/* /ai/write-article */}
          <Route path='blog-titles' element={<BlogTitles />} /> {/* /ai/blog-titles */}
          <Route path='remove-background' element={<RemoveBackground />} /> {/* /ai/blog-titles */}
          <Route path='remove-object' element={<RemoveObject />} /> {/* /ai/blog-titles */}
          <Route path='review-resume' element={<ReviewResume />} /> {/* /ai/blog-titles */}
          <Route path='community' element={<Community />} /> {/* /ai/blog-titles */}
          <Route path='generate-images' element={<GenerateImages />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
