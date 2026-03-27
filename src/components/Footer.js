import React from 'react';

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <p>© {year} Smart Municipal Waste Management</p>
    </footer>
  );
}

export default Footer;