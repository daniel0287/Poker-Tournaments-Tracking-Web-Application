import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { IDealer } from '@/domain/IDealer';
import DealerService from '@/services/DealerService';
import { AppContext } from '@/state/AppContext';
import { useContext } from 'react';
import Link from 'next/link';

export default function DeleteDealer() {
    const router = useRouter();
    const { id } = router.query;
    const [dealer, setDealer] = useState<IDealer | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const context = useContext(AppContext);

    if (!context) {
        throw new Error('AppContext must be used within an AppState provider');
    }

    const { userInfo } = context;

    useEffect(() => {
        const loadDealer = async () => {
            if (!id || typeof id !== 'string') return;
            try {
                const storedJwt = localStorage.getItem('jwt');
                if (storedJwt) {
                    const response = await DealerService.getById(storedJwt, id);
                    if (response.data) {
                        setDealer(response.data);
                    } else {
                        console.error("Failed to load dealer:", response.errors);
                        setError("Failed to load dealer.");
                    }
                } else {
                    setError("No JWT found. Please log in.");
                }
            } catch (error) {
                console.error("Failed to load dealer:", error);
                setError("An unexpected error occurred while loading dealer.");
            } finally {
                setIsLoading(false);
            }
        };

        if (userInfo) {
            loadDealer();
        }
    }, [userInfo, id]);

    const handleDelete = async () => {
        if (!id || typeof id !== 'string') return;
        try {
            const storedJwt = localStorage.getItem('jwt');
            if (storedJwt) {
                const response = await DealerService.delete(storedJwt, id);
                if (!response.errors) {
                    router.push('/poker/dealers');
                } else {
                    console.error("Failed to delete dealer:", response.errors);
                    setError("Failed to delete dealer.");
                }
            } else {
                setError("No JWT found. Please log in.");
            }
        } catch (error) {
            console.error("Failed to delete dealer:", error);
            setError("An unexpected error occurred while deleting dealer.");
        }
    };

    if (isLoading) return (<h1>Loading Dealer...</h1>);
    if (error) return (<h1>{error}</h1>);
    if (!dealer) return (<h1>Dealer not found</h1>);

    return (
        <>
            <h1>Delete Dealer</h1>
            <h3>Are you sure you want to delete this dealer?</h3>
            <div>
                <h4>Dealer Details</h4>
                <hr />
                <dl className="row">
                    <dt className="col-sm-2">TournamentId</dt>
                    <dd className="col-sm-10">{dealer.tournamentId}</dd>
                    <dt className="col-sm-2">Username</dt>
                    <dd className="col-sm-10">{dealer.username}</dd>
                </dl>
                <button className="btn btn-danger" onClick={handleDelete}>Delete</button> |
                <Link href="/poker/dealers"><a>Back to List</a></Link>
            </div>
        </>
    );
}
