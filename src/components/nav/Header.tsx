import Link from "next/link";
import Identity from "./Identity";
import { useEffect, useState } from "react";

const Header: React.FC = () => {
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserRole = () => {
      const role = localStorage.getItem('userRole');
      console.log('Fetched userRole from localStorage in Header:', role);
      setUserRole(role && role !== 'null' ? role : null);
    };

    fetchUserRole();

    // Set an interval to recheck the userRole every second
    const intervalId = setInterval(fetchUserRole, 1000);

    // Clear the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, []);

  console.log('Header received userRole:', userRole);

  return (
    <header>
      <nav className="navbar navbar-expand-sm navbar-toggleable-sm navbar-light bg-white border-bottom box-shadow mb-3">
        <div className="container">
          <Link href="/" className="navbar-brand">PokerApp</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target=".navbar-collapse" aria-controls="navbarSupportedContent"
            aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="navbar-collapse collapse d-sm-inline-flex justify-content-between">
            <ul className="navbar-nav flex-grow-1">
              {userRole !== 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/tournaments" className="nav-link text-dark">Tournaments</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/tournaments" className="nav-link text-dark">ManageTournaments</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/dealers" className="nav-link text-dark">Dealers</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/locations" className="nav-link text-dark">Locations</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/placements" className="nav-link text-dark">Placements</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/prizes" className="nav-link text-dark">Prizes</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/tables" className="nav-link text-dark">Tables</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/tournamenttypes" className="nav-link text-dark">Tournament Types</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/units" className="nav-link text-dark">Units</Link>
                </li>
              )}
              {userRole === 'Admin' && (
                <li className="nav-item">
                  <Link href="/poker/admin/userintournaments" className="nav-link text-dark">Users In Tournaments</Link>
                </li>
              )}
            </ul>
            <Identity />
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;
