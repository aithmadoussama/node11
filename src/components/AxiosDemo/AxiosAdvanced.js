import React, {
    useState,
    useRef,
    useEffect,
} from "react";

import axios from "axios";
import api from "../../services/axiosInstance";

function AxiosAdvanced() {
    const [searchTerm, setSearchTerm] =
        useState("");

    const [searchResults, setSearchResults] =
        useState([]);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState(null);

    const [uploadProgress, setUploadProgress] =
        useState(0);

    const [uploadStatus, setUploadStatus] =
        useState(null);

    const [file, setFile] =
        useState(null);

    // Référence du token d’annulation
    const cancelTokenRef = useRef(null);

    // Nettoyage lors du démontage
    useEffect(() => {
        return () => {
            if (cancelTokenRef.current) {
                cancelTokenRef.current.cancel(
                    "Composant démonté"
                );
            }
        };
    }, []);

    // Recherche avec annulation
    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            setError(
                "Veuillez entrer un terme de recherche"
            );

            return;
        }

        setLoading(true);
        setError(null);

        // Annuler ancienne requête
        if (cancelTokenRef.current) {
            cancelTokenRef.current.cancel(
                "Nouvelle recherche lancée"
            );
        }

        // Nouveau token
        cancelTokenRef.current =
            axios.CancelToken.source();

        try {
            const response = await api.get('/posts', {
                params: {
                    q: searchTerm // Axios s'occupe de l'encodage proprement
                },
                cancelToken: cancelTokenRef.current.token,
            });

            setSearchResults(response.data);
        } catch (error) {
            if (!axios.isCancel(error)) {
                setError(
                    `Erreur lors de la recherche : ${error.message}`
                );
            } else {
                console.log(
                    "Recherche annulée :",
                    error.message
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // Gestion du fichier
    const handleFileChange = (e) => {
        setFile(e.target.files[0]);

        setUploadProgress(0);
        setUploadStatus(null);
    };

    // Upload du fichier
    const handleFileUpload = async () => {
        if (!file) {
            setUploadStatus(
                "Veuillez sélectionner un fichier"
            );

            return;
        }

        setUploadStatus("uploading");
        setUploadProgress(0);

        const formData = new FormData();

        formData.append("file", file);

        try {
            await axios.post(
                "https://httpbin.org/post",
                formData,
                {
                    headers: {
                        "Content-Type":
                            "multipart/form-data",
                    },

                    onUploadProgress: (
                        progressEvent
                    ) => {
                        const percentCompleted =
                            Math.round(
                                (progressEvent.loaded *
                                    100) /
                                progressEvent.total
                            );

                        setUploadProgress(
                            percentCompleted
                        );
                    },
                }
            );

            setUploadStatus("success");

            setTimeout(() => {
                setUploadStatus(null);
                setUploadProgress(0);
                setFile(null);
            }, 3000);
        } catch (error) {
            setUploadStatus(
                `Erreur : ${error.message}`
            );
        }
    };

    // Annulation manuelle
    const cancelSearch = () => {
        if (cancelTokenRef.current) {
            cancelTokenRef.current.cancel(
                "Recherche annulée par l'utilisateur"
            );

            setLoading(false);
        }
    };

    // Requêtes parallèles
    const fetchMultipleResources =
        async () => {
            setLoading(true);
            setError(null);

            try {
                const [
                    usersResponse,
                    postsResponse,
                    commentsResponse,
                ] = await Promise.all([
                    api.get("/users"),
                    api.get("/posts"),
                    api.get("/comments"),
                ]);

                console.log(
                    "Utilisateurs :",
                    usersResponse.data
                );

                console.log(
                    "Posts :",
                    postsResponse.data
                );

                console.log(
                    "Commentaires :",
                    commentsResponse.data
                );

                setError(
                    "Données récupérées avec succès ! Consultez la console."
                );
            } catch (error) {
                setError(
                    `Erreur lors du chargement : ${error.message}`
                );
            } finally {
                setLoading(false);
            }
        };

    return (
        <div className="axios-advanced">
            <h2>
                Fonctionnalités avancées d’Axios
            </h2>

            {/* SECTION RECHERCHE */}
            <div className="search-section">
                <h3>
                    Recherche avec annulation
                </h3>

                <div className="search-controls">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) =>
                            setSearchTerm(
                                e.target.value
                            )
                        }
                        placeholder="Rechercher des posts..."
                    />

                    <button
                        onClick={handleSearch}
                        disabled={loading}
                    >
                        Rechercher
                    </button>

                    <button
                        onClick={cancelSearch}
                        disabled={!loading}
                    >
                        Annuler
                    </button>
                </div>

                {loading && (
                    <div className="loading">
                        Recherche en cours...
                    </div>
                )}

                {error && (
                    <div className="error">
                        {error}
                    </div>
                )}

                {searchResults.length > 0 && (
                    <div className="search-results">
                        <h4>
                            Résultats (
                            {searchResults.length})
                        </h4>

                        <ul>
                            {searchResults.map(
                                (result) => (
                                    <li
                                        key={result.id}
                                    >
                                        <strong>
                                            {result.title}
                                        </strong>

                                        <p>
                                            {result.content}
                                        </p>
                                    </li>
                                )
                            )}
                        </ul>
                    </div>
                )}
            </div>

            {/* SECTION UPLOAD */}
            <div className="upload-section">
                <h3>
                    Téléversement avec progression
                </h3>

                <div className="upload-controls">
                    <input
                        type="file"
                        onChange={
                            handleFileChange
                        }
                        disabled={
                            uploadStatus ===
                            "uploading"
                        }
                    />

                    <button
                        onClick={
                            handleFileUpload
                        }
                        disabled={
                            !file ||
                            uploadStatus ===
                            "uploading"
                        }
                    >
                        Téléverser
                    </button>
                </div>

                {uploadStatus ===
                    "uploading" && (
                        <div className="progress-container">
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${uploadProgress}%`,
                                    }}
                                ></div>
                            </div>

                            <div className="progress-text">
                                {uploadProgress}%
                            </div>
                        </div>
                    )}

                {uploadStatus ===
                    "success" && (
                        <div className="success-message">
                            ✅ Fichier téléversé avec
                            succès !
                        </div>
                    )}

                {uploadStatus &&
                    uploadStatus !==
                    "uploading" &&
                    uploadStatus !==
                    "success" && (
                        <div className="error-message">
                            {uploadStatus}
                        </div>
                    )}
            </div>

            {/* SECTION REQUÊTES */}
            <div className="parallel-section">
                <h3>
                    Requêtes parallèles
                </h3>

                <button
                    onClick={
                        fetchMultipleResources
                    }
                    disabled={loading}
                >
                    Charger plusieurs ressources
                </button>
            </div>
        </div>
    );
}

export default AxiosAdvanced;