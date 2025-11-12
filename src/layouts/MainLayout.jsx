import React, { useState } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Container from "@mui/material/Container";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";


export default function MainLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerWidth = 260;

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <CssBaseline />
      {/* Sidebar temporary for mobile */}
      <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} variant="temporary" drawerWidth={drawerWidth} />
      {/* Sidebar permanent for md+ */}
    <Sidebar variant="permanent" drawerWidth={drawerWidth} />

      <Box component="main" sx={{ flexGrow: 1 }}>
     <Navbar  onOpenSidebar={handleDrawerToggle} />
        <Toolbar />
        <Container maxWidth="xl" sx={{ py: 3 }}>
          {children}
        </Container>
      </Box>
    </Box>
  );
}