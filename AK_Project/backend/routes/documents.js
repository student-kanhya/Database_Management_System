router.get('/history', async (req, res) => {
	try {
		const history = await DocumentHistory.find(); // Replace with your model
		res.status(200).json(history);
	} catch (error) {
		console.error('Error fetching history:', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
});

router.delete('/history/:id', async (req, res) => {
	try {
		const { id } = req.params;
		await DocumentHistory.findByIdAndDelete(id); // Replace with your model
		res.status(200).json({ message: 'Document deleted successfully' });
	} catch (error) {
		console.error('Error deleting document:', error);
		res.status(500).json({ message: 'Internal Server Error' });
	}
});
