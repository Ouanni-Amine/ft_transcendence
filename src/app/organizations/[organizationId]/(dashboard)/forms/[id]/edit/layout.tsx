import  { ReactNode } from 'react'

export const layout = ({children} : {children : ReactNode}) => {
  return (
    <div className='max-w-2xl mx-auto'>
        {children}
    </div>
  )
}

export default layout