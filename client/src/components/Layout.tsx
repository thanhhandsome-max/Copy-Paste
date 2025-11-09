import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './Layout.module.css'

interface LayoutProps {
  children: ReactNode
  title?: string
}

const Layout = ({ children, title }: LayoutProps) => {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.container}>
          <Link to="/" className={styles.logo}>
            🏛️ AR Travel Guide
          </Link>
          <nav className={styles.nav}>
            <Link to="/">Trang chủ</Link>
            <Link to="/ar-demo">AR Demo</Link>
            <Link to="/scan">Quét</Link>
            <Link to="/manage">Quản lý</Link>
          </nav>
        </div>
      </header>
      
      <main className={styles.main}>
        {title && <h1 className={styles.title}>{title}</h1>}
        {children}
      </main>
      
      <footer className={styles.footer}>
        <p>© 2025 AR Travel Guide - Built with TypeScript + React</p>
      </footer>
    </div>
  )
}

export default Layout
