import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  Layers,
  Ruler,
  Boxes,
  Calculator,
  FileText,
  Wallet,
  IndianRupee,
  CheckSquare,
  Settings
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

// All sidebar menu links
const menuItems = [
  { name: 'Overview', icon: LayoutDashboard, path: '/' },
  { name: 'All Projects', icon: Building2, path: '/all-projects' },
  { name: 'Add Project', icon: PlusCircle, path: '/add-project' },
  { name: 'Floor Details', icon: Layers, path: '/floor-details' },
  { name: 'Measurements', icon: Ruler, path: '/measurements' },
  { name: 'Materials', icon: Boxes, path: '/materials' },
  { name: 'Estimator', icon: Calculator, path: '/estimator' },
  { name: 'Quotations', icon: FileText, path: '/quotations' },
  { name: 'Payments', icon: IndianRupee, path: '/payments' },
  { name: 'Expenses', icon: Wallet, path: '/expenses' },
  { name: 'Work Progress', icon: CheckSquare, path: '/progress' }
];

function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Brand Logo */}
      <div className="logo">
        <Building2 size={28} />
        <h2>BUILDTRACK</h2>
      </div>

      <p className="menu-title">MAIN MENU</p>

      {/* Main Navigation Links */}
      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `menu-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Settings Link */}
      <NavLink
        to="/settings"
        className={({ isActive }) =>
          `settings-link ${isActive ? 'active' : ''}`
        }
      >
        <Settings size={19} />
        <span>Settings</span>
      </NavLink>
    </aside>
  );
}

export default Sidebar;
