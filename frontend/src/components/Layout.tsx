import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  Tabs,
  Tab,
} from '@mui/material';
import { Home, CompareArrows, Assessment } from '@mui/icons-material';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const getTabValue = () => {
    if (location.pathname === '/') return 0;
    if (location.pathname === '/comparativas') return 1;
    if (location.pathname === '/informe') return 2;
    return 0;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            EASYCOMP - Comparador de Tarifas de Energía
          </Typography>
        </Toolbar>
        <Tabs
          value={getTabValue()}
          textColor="inherit"
          indicatorColor="secondary"
          sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'primary.dark' }}
        >
          <Tab
            icon={<Home />}
            label="Inicio"
            component={Link}
            to="/"
          />
          <Tab
            icon={<CompareArrows />}
            label="Comparativas"
            component={Link}
            to="/comparativas"
          />
          <Tab
            icon={<Assessment />}
            label="Informe"
            component={Link}
            to="/informe"
          />
        </Tabs>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4, flex: 1 }}>
        {children}
      </Container>

      <Box
        component="footer"
        sx={{
          py: 3,
          px: 2,
          mt: 'auto',
          backgroundColor: (theme) =>
            theme.palette.mode === 'light'
              ? theme.palette.grey[200]
              : theme.palette.grey[800],
        }}
      >
        <Container maxWidth="sm">
          <Typography variant="body2" color="text.secondary" align="center">
            EASYCOMP © {new Date().getFullYear()} - Desarrollado con Claude Code
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;
