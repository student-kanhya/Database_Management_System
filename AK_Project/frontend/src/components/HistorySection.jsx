import React, { useState, useEffect } from 'react';

const DocumentHistory = () => {
	const [history, setHistory] = useState([]);

	useEffect(() => {
		const fetchHistory = async () => {
			try {
				const response = await fetch('/api/documents/history');
				const data = await response.json();
				setHistory(data);
			} catch (error) {
				console.error('Error fetching history:', error);
			}
		};
		fetchHistory();
	}, []);

	const handleDelete = async (id) => {
		try {
			const response = await fetch(`/api/documents/history/${id}`, {
				method: 'DELETE',
			});
			if (response.ok) {
				alert('Document deleted successfully');
				setHistory(history.filter((item) => item._id !== id)); // Update UI
			} else {
				alert('Failed to delete document');
			}
		} catch (error) {
			console.error('Error deleting document:', error);
			alert('An error occurred');
		}
	};

	return (
		<div>
			<h1>Document History</h1>
			{history.map((item) => (
				<div key={item._id}>
					<p>{item.title}</p>
					<button onClick={() => handleDelete(item._id)}>Delete</button>
				</div>
			))}
		</div>
	);
};

export default DocumentHistory;
