import React from 'react'
import allProducts from "../Assets/Frontend_Assets/all_product"
import Items from './Items'

const AllProducts = () => {
  return (
    <div className='allProducts'> 
        <h1>COLLECTION</h1>
        <hr />
        <div className="all-products">
            {allProducts.map((items, index)=>{
                return <Items key={index} id={items.id} name={items.name} image={items.image} new_price={items.new_price} old_price={items.old_price} />
            })}
        </div>
    </div>
  )
}

export default AllProducts