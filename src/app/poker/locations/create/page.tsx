"use client"

import LocationService from "@/services/LocationService";
import { AppContext } from "@/state/AppContext";
import { useContext, useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateLocation() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [address, setAddress] = useState("");
    const [validationError, setValidationError] = useState("");

    const { userInfo } = useContext(AppContext)!;

    const handleSubmit = async () => {
        if (name.length < 1 || address.length < 1) {
            setValidationError("Invalid input lengths");
            return;
        }

        const location = { id: "", name, address };
        const response = await LocationService.create(userInfo!.jwt, location);

        if (response.data) {
            router.push("/poker/locations");
        } else if (response.errors && response.errors.length > 0) {
            setValidationError(response.errors[0]);
        }
    };

    return (
        <div className="row">
            <div className="col-md-5">
                <h2>Create Location</h2>
                <hr/>
                <div className="text-danger" role="alert">{validationError}</div>
                <div className="form-floating mb-3">
                    <input value={name}
                        onChange={(e) => { setName(e.target.value); setValidationError(""); }}
                        id="name" type="text" className="form-control" placeholder="Name"/>
                    <label htmlFor="name" className="form-label">Name</label>
                </div>
                <div className="form-floating mb-3">
                    <input 
                        value={address} 
                        onChange={(e) => { setAddress(e.target.value); setValidationError(""); }}
                        id="address" type="text" className="form-control" placeholder="Address"/>
                    <label htmlFor="address" className="form-label">Address</label>
                </div>
                <div>
                    <button onClick={handleSubmit} className="w-100 btn btn-lg btn-primary">Create</button>
                </div>
            </div>
        </div>
    );
}
