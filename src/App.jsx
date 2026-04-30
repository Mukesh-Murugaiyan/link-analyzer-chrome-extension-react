import { useState } from "react";
import "./popup.css";

function App() {
  const [links, setLinks] = useState([]);
  const [externalOnly, setExternalOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("");

  const usefulLinks = [
    { text: "Mukesh M", href: "https://yourwebsite.com" },
    { text: "Portfolio", href: "https://yourportfolio.com" },
    { text: "GitHub", href: "https://github.com/username" },
    { text: "LinkedIn", href: "https://linkedin.com/in/username" },
  ];

  const analyzeLinks = async () => {
    // eslint-disable-next-line no-undef
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentDomain = new URL(tab.url).hostname;
    setDomain(currentDomain);

    // eslint-disable-next-line no-undef
    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        function: () =>
          Array.from(document.querySelectorAll("a")).map(a => ({
            href: a.href,
            text: a.innerText || a.title || a.href
          })).filter(Boolean)
      },
      (results) => {
        const allLinks = [...new Set(results[0].result.map(l => JSON.stringify(l)))].map(l => JSON.parse(l));
        setLinks(allLinks);
      }
    );
  };

  const filteredLinks = links.filter(link => {
    if (externalOnly && link.href.includes(domain)) return false;
    if (search && !link.href.toLowerCase().includes(search.toLowerCase()) && !link.text.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const removeLink = (linkToRemove) => setLinks(prev => prev.filter(l => l.href !== linkToRemove.href));

  const copyAll = () => {
    const text = filteredLinks.map(l => l.href).join("\n");
    navigator.clipboard.writeText(text);
  };

  const exportCSV = () => {
    const csv = "Text,URL\n" + filteredLinks.map(l => `"${l.text.replace(/"/g, '""')}","${l.href}"`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "links.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app dark">
      <h2>
        <img src="/icon48.png" alt="Logo" className="header-logo" />
        Link Analyzer Pro
      </h2>
      <button className="analyze-btn" onClick={analyzeLinks}>Analyze Links</button>

      {links.length > 0 && (
        <>
          <div className="options">
            <label>
              <input type="checkbox" checked={externalOnly} onChange={() => setExternalOnly(!externalOnly)} />
              External only
            </label>
            <input type="text" placeholder="Search links..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="controls">
            <button className="copy-btn" onClick={copyAll}>Copy All</button>
            <button className="export-btn" onClick={exportCSV}>Export CSV</button>
          </div>

          <p className="link-count">Total: {filteredLinks.length}</p>

          <div className="table-container">
            <table className="link-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>URL</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLinks.map((link, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td className="link-name">{link.text}</td>
                    <td className="link-url-truncate">
                      <a href={link.href} target="_blank" rel="noopener noreferrer">
                        {link.href}
                      </a>
                    </td>
                    <td>
                      <button className="remove-btn" onClick={() => removeLink(link)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="useful-links-section">
        <h3>💡 Useful Links</h3>

        <div className="useful-form">
          {usefulLinks.map((link, idx) => (
            <div key={idx} className="useful-row">
              <div className="useful-text">
                <span className="title">{link.text}</span>
                <span className="url">{link.href}</span>
              </div>

              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="visit-btn"
              >
                Visit
              </a>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default App;
