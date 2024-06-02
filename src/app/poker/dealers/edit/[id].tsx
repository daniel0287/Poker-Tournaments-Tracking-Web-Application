"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/router";
import { AppContext } from "@/state/AppContext";
import DealerService from "@/services/DealerService";
import { IDealer } from "@/domain/IDealer";

export default function EditDealer() {
    const [dealer, setDealer] = useState<IDealer | null>(null);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);
    const router = useRouter();
    const { id } = router.query;

    useEffect(() => {
        const loadDealer = async () => {
            if (id && typeof id === 'string') {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    const response = await DealerService.getById(storedJwt, id);
                    if (response.data) {
                        setDealer(response.data);
                    } else {
                        setError("Failed to load dealer.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            }
        };
        loadDealer();
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (dealer) {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const response = await DealerService.update(storedJwt, dealer.id, dealer);
                if (!response.errors) {
                    router.push('/poker/dealers');
                } else {
                    setError("Failed to save dealer.");
                }
            }
        }
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        if (dealer) {
            setDealer({ ...dealer, [name]: value });
        }
    };

    if (!dealer) return <h1>Loading...</h1>;
    if (error) return <h1>{error}</h1>;

    return (
        <>
            <header className="navbar navbar-expand-sm navbar-toggleable-sm navbar-light bg-white border-bottom box-shadow mb-3">
                <div className="container-fluid">
                    <a className="navbar-brand" href="/">PokerApp</a>
                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target=".navbar-collapse" aria-controls="navbarSupportedContent"
                            aria-expanded="false" aria-label="Toggle navigation">
                        <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="navbar-collapse collapse d-sm-inline-flex justify-content-between">
                        <ul className="navbar-nav flex-grow-1">
                            <li className="nav-item">
                                <a className="nav-link text-dark" href="/">Home</a>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link text-dark" href="/Home/Privacy">Privacy</a>
                            </li>
                            <li className="nav-item">
                                <div className="dropdown">
                                    <button className="btn btn-secondary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                                        Controllers
                                    </button>
                                    <div className="dropdown-menu" aria-labelledby="dropdownMenuButton">
                                        <a className="nav-link text-dark" href="/admin/Table">Table</a>
                                        <a className="nav-link text-dark" href="/admin/Placement">Placement</a>
                                        <a className="nav-link text-dark" href="/admin/Dealer">Dealer</a>
                                        <a className="nav-link text-dark" href="/admin/Unit">Unit</a>
                                        <a className="nav-link text-dark" href="/admin/AppUser">AppUser</a>
                                        <a className="nav-link text-dark" href="/admin/AppRole">AppRole</a>
                                        <a className="nav-link text-dark" href="/admin/TournamentType">TournamentType</a>
                                    </div>
                                </div>
                            </li>
                        </ul>
                        <ul className="navbar-nav">
                            <li className="nav-item">
                                <a className="nav-link text-dark" title="Manage" href="/Identity/Account/Manage">Hello Admin Eesti!</a>
                            </li>
                            <li className="nav-item">
                                <form className="form-inline" action="/Identity/Account/Logout?returnUrl=%2F" method="post">
                                    <button type="submit" className="nav-link btn btn-link text-dark">Logout</button>
                                    <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XV70xcJWKTSgHCR-nzD85d-Vzs9n6Ft_GacwEzKiV8jVfRom_bNlI9uHndbKhyKSuA2zC0cPmQUEPsBS391gMGVK5Ta065_-ENwNmnDm56vaCuMJGKTjYWyZ19VwMrArpr3A4OL1O5aewD15z_rEUf-JRHeRU_77U23O0jY7tg1rQ" />
                                </form>
                            </li>
                        </ul>
                    </div>
                </div>
            </header>
            <div className="container">
                <main role="main" className="pb-3">
                    <h1>Edit</h1>
                    <h4>Dealer</h4>
                    <hr />
                    <div className="row">
                        <div className="col-md-4">
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="control-label" htmlFor="TournamentId">TournamentId</label>
                                    <input className="form-control" type="text" id="TournamentId" name="TournamentId" value={dealer.tournamentId} onChange={handleChange} required />
                                    <span className="text-danger field-validation-valid" data-valmsg-for="TournamentId" data-valmsg-replace="true"></span>
                                </div>
                                <div className="form-group">
                                    <label className="control-label" htmlFor="Username">Username</label>
                                    <input className="form-control" type="text" id="Username" name="Username" value={dealer.username} onChange={handleChange} required />
                                    <span className="text-danger field-validation-valid" data-valmsg-for="Username" data-valmsg-replace="true"></span>
                                </div>
                                <div className="form-group">
                                    <input type="submit" value="Save" className="btn btn-primary" />
                                </div>
                                <input name="__RequestVerificationToken" type="hidden" value="CfDJ8PSEk8pDmzlCkrmpyr3d8XV70xcJWKTSgHCR-nzD85d-Vzs9n6Ft_GacwEzKiV8jVfRom_bNlI9uHndbKhyKSuA2zC0cPmQUEPsBS391gMGVK5Ta065_-ENwNmnDm56vaCuMJGKTjYWyZ19VwMrArpr3A4OL1O5aewD15z_rEUf-JRHeRU_77U23O0jY7tg1rQ" />
                            </form>
                        </div>
                    </div>
                    <div>
                        <a href="/Admin/Dealer">Back to List</a>
                    </div>
                </main>
            </div>
            <footer className="border-top footer text-muted">
                <div className="container">
                    &copy; 2024 - PokerApp - <a href="/Home/Privacy">Privacy</a>
                </div>
            </footer>
            <script src="/lib/jquery/dist/jquery.min.js"></script>
            <script src="/lib/bootstrap/dist/js/bootstrap.bundle.min.js"></script>
            <script src="/js/site.js?v=hRQyftXiu1lLX2P9Ly9xa4gHJgLeR1uGN5qegUobtGo"></script>
        </>
    );
}
