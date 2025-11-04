
import Content from "./comp/Content";
import "./home.css"
function App() {
   return (
   <>
      <div className="app-container">
      <header className="site-header">
        <h3>My App</h3>
      </header>
      <main>
        <Content />
      </main>
      <footer className="site-footer">
        <p>© 2025</p>
      </footer>
    </div>
    </>
  )
}
export default App
