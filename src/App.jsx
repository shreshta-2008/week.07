import React, { useState, useEffect, useMemo } from 'react';
import './App.css'; // Ensure animations and magic-card styles are loaded

// --- 1. Rendering Boundary: Memoized Navbar ---
// This prevents the nav from re-rendering when the user types in the form
const Navbar = React.memo(({ isLoggedIn, onLogout }) => (
  <nav style={{ padding: '20px', textAlign: 'center', borderBottom: '1px solid #d4af37' }}>
    <a href="#home" style={navLink}>Great Hall</a>
    <a href="#products" style={navLink}>Diagon Alley</a>
    <a href="#contact" style={navLink}>Owl Post</a>
    {isLoggedIn ? (
      <button onClick={onLogout} style={{marginLeft: '20px'}}>Logout</button>
    ) : (
      <span style={{fontSize: '0.8rem', marginLeft: '10px'}}>(Log in to use Owl Post)</span>
    )}
  </nav>
));

// --- 2. Pages & Components ---

const Home = () => (
  <div className="magic-card">
    <h1>The Great Hall</h1>
    <p>Welcome to Hogwarts. Your journey begins at the click of a Portkey.</p>
  </div>
);

const Products = ({ subRoute }) => {
  // Nested Routing Logic: Check for a sub-path in the URL hash
  if (subRoute === 'wand') {
    return (
      <div className="magic-card">
        <h3>Ollivanders Wand Shop</h3>
        <p>11" Holly, Phoenix feather core. Very supple.</p>
        <div style={{marginTop: '15px', borderTop: '1px solid #444', paddingTop: '10px'}}>
          <h4>Reviews:</h4>
          <p>"The wand chooses the wizard, Mr. Potter!" - Garrick Ollivander</p>
        </div>
        <a href="#products" style={{color: '#d4af37'}}>Back to Shops</a>
      </div>
    );
  }

  return (
    <div className="magic-card">
      <h2>Diagon Alley</h2>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        <li style={{margin: '10px 0'}}>
          <a href="#products/wand" style={navLink}>Visit Ollivanders</a>
        </li>
      </ul>
    </div>
  );
};

// --- 3. Form Engineering: Controlled Component with Pensieve (LocalStorage) ---
const ContactForm = () => {
  const [form, setForm] = useState(() => {
    const saved = localStorage.getItem('pensieve_draft');
    return saved ? JSON.parse(saved) : { name: '', email: '', message: '' };
  });
  
  const [errors, setErrors] = useState({});

  // Sync state to local storage (The Pensieve)
  useEffect(() => {
    localStorage.setItem('pensieve_draft', JSON.stringify(form));
  }, [form]);

  const validate = () => {
    const e = {};
    if (!form.name) e.name = "A wizard must have a name.";
    if (!form.email.includes('@')) e.email = "Your owl-mail address is missing a sign.";
    if (form.message.length < 10) e.message = "This message is too short to carry any magic.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (validate()) {
      alert("Expecto Patronum! Your message has been sent.");
      localStorage.removeItem('pensieve_draft');
      setForm({ name: '', email: '', message: '' });
    }
  };

  return (
    <div className="magic-card">
      <h2>Owl Post</h2>
      <p style={{fontSize: '0.8rem', opacity: 0.6}}>Draft saved in the Pensieve</p>
      <form onSubmit={handleSend}>
        <input 
          placeholder="Wizard Name"
          value={form.name}
          onChange={e => setForm({...form, name: e.target.value})}
        />
        {errors.name && <span className="error-flame">{errors.name}</span>}

        <input 
          placeholder="Owl-mail (Email)"
          value={form.email}
          onChange={e => setForm({...form, email: e.target.value})}
        />
        {errors.email && <span className="error-flame">{errors.email}</span>}

        <textarea 
          placeholder="What is your message?"
          value={form.message}
          onChange={e => setForm({...form, message: e.target.value})}
        />
        {errors.message && <span className="error-flame">{errors.message}</span>}

        <button type="submit">Cast Message</button>
      </form>
    </div>
  );
};

// --- 4. Main Engine ---

export default function App() {
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const onHashChange = () => setCurrentHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Simple Router Switch
  const renderContent = () => {
    const parts = currentHash.split('/');
    const rootPath = parts[0] || '#home';
    const subPath = parts[1];

    switch (rootPath) {
      case '#products':
        return <Products subRoute={subPath} />;
      case '#contact':
        // Protected Route logic
        return isLoggedIn ? <ContactForm /> : (
          <div className="magic-card">
            <h2>Access Denied</h2>
            <p>You must be authenticated to send an Owl.</p>
            <button onClick={() => setIsLoggedIn(true)}>Log In (Alohomora)</button>
          </div>
        );
      default:
        return <Home />;
    }
  };

  return (
    <>
      <div className="stars"></div>
      <Navbar isLoggedIn={isLoggedIn} onLogout={() => setIsLoggedIn(false)} />
      <main>
        {renderContent()}
      </main>
    </>
  );
}

const navLink = { color: '#d4af37', margin: '0 15px', textDecoration: 'none', fontWeight: 'bold' };