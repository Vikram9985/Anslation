import React from "react";
import PasswordGenerator from "./components/PasswordGenerator";

function App() {
  return (
    <div className="container">
      <header className="header">
        <h1>Password Generator</h1>
        <p className="subtitle">Choose length → Special chars → Generate</p>
      </header>
      <PasswordGenerator />
      <footer className="footer">
        <p>Built for Anslation – Mini Project</p>
      </footer>
    </div>
  );
}

export default App;
