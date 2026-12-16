function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>&copy; {currentYear} CampusEats &middot; BICS 3301, IIUM</p>
        <p>Order ahead, skip the queue</p>
      </div>
    </footer>
  )
}

export default Footer
