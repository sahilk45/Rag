import React, { useState } from "react";
import axios from "axios";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Container,
  Paper,
  Button,
  TextField,
  Divider,
  Chip,
  CircularProgress,
  Alert,
  CssBaseline,
  ThemeProvider,
  createTheme,
  IconButton,
  Tooltip
} from "@mui/material";
import {
  Psychology as PsychologyIcon,
  Send as SendIcon,
  ContentCopy as CopyIcon,
  Menu as MenuIcon
} from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

// ---------------- THEME ----------------
const darkTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#14142a",
      paper: "#1d1b31",
    },
    primary: { main: "#6366f1", dark: "#4f46e5" },
    secondary: { main: "#ec4899" },
    text: { primary: "#f3f4f6", secondary: "#a1a1aa" },
    divider: "#2E2E43",
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { fontWeight: 500, letterSpacing: 0.5 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { borderRadius: 16 } } },
    MuiButton: { styleOverrides: { root: { borderRadius: 10 } } }
  }
});

// ---------------- NAVBAR ----------------
function Navbar() {
  return (
    <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <PsychologyIcon sx={{ color: "primary.main", fontSize: 32 }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              background: "linear-gradient(90deg,#6366f1,#ec4899)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            RAG Query Desk
          </Typography>
        </Box>
        <IconButton color="inherit">
          <MenuIcon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
}

// ---------------- QUERY FORM ----------------
function QueryForm({ query, setQuery, loading, handleSubmit }) {
  return (
    <Paper
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      elevation={8}
      sx={{ p: 3, background: "rgba(80,81,237,0.07)", mb: 4 }}
    >
      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          multiline
          rows={3}
          label="Your question"
          placeholder="Ask anything…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={loading}
          sx={{ mb: 2 }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={loading || !query.trim()}
          startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
          sx={{
            background: "linear-gradient(90deg,#6366f1,#ec4899)",
            "&:hover": { background: "linear-gradient(90deg,#4f46e5,#db2777)" },
          }}
        >
          {loading ? "Processing…" : "Send Query"}
        </Button>
      </form>
    </Paper>
  );
}

// ---------------- RESPONSE CARD ----------------
function ResponseCard({ response }) {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(response.response || "");
  };

  return (
    <Paper
      component={motion.div}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      elevation={10}
      sx={{ p: 3, background: "rgba(34,34,40,0.86)", backdropFilter: "blur(6px)", mb: 3 }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" color="primary">Answer</Typography>
        <Tooltip title="Copy answer">
          <IconButton size="small" onClick={copyToClipboard}>
            <CopyIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <Typography variant="body1" sx={{ mb: 2 }}>
        <ReactMarkdown>{response.response || "No response received"}</ReactMarkdown>
      </Typography>
      
      <Divider sx={{ my: 2 }} />
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Citations:
      </Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {Array.isArray(response.citations)
          ? response.citations.map((cite, i) => (
              <Chip key={i} label={cite || `Citation ${i+1}`} size="small" color="secondary"/>
            ))
          : <Chip label={response.citations || "None"} size="small" />}
      </Box>
    </Paper>
  );
}

// ---------------- STATUS BLOCK ----------------
function StatusBlock({ error, loading }) {
  if (error) return <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>;
  if (loading) return (
    <Box display="flex" justifyContent="center" my={4}>
      <CircularProgress />
    </Box>
  );
  return null;
}

// ---------------- APP ----------------
function App() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setError("Please enter a query.");
      return;
    }
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await axios.post(
        "https://agent-kdg.onrender.com/query",
        { query: query.trim() },
        { headers: { "Content-Type": "application/json" }, timeout: 30000 }
      );
      setResponse(result.data);
    } catch (err) {
      if (err.code === "ECONNABORTED") setError("Request timed out. Try again.");
      else if (err.response) setError(`Server error: ${err.response.status} - ${err.response.data?.detail || "Unknown error"}`);
      else if (err.request) setError("Network error. Check your connection.");
      else setError("Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Navbar />
      <Box sx={{ minHeight: "100vh", background: "linear-gradient(120deg,#14142a 0%,#2f2f44 100%)", py: 4 }}>
        <Container maxWidth="md">
          <QueryForm query={query} setQuery={setQuery} loading={loading} handleSubmit={handleSubmit} />
          <StatusBlock error={error} loading={loading} />
          <AnimatePresence>
            {response && !loading && <ResponseCard response={response} />}
          </AnimatePresence>
          <Box textAlign="center" mt={5} color="text.secondary" fontSize="0.9rem">
            &copy; {new Date().getFullYear()} RAG Query Desk · Powered by Gemini 2.5 Flash
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
