/**
 * Handle chat requests for the GovAI Assistant.
 * For the hackathon demo, we provide intelligent-sounding mock responses 
 * based on the user's message intent since we don't have a live LLM key.
 */
exports.chatWithGovAI = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, error: 'Message is required' });
        }

        const msgLower = message.toLowerCase();
        let reply = "";

        // Simple intent matching for Hackathon WOW factor
        if (msgLower.includes('booth') && (msgLower.includes('risk') || msgLower.includes('danger'))) {
            reply = "Based on our latest predictive models, Booth 42 and Booth 17 showing highest risk due to recent demographic shifts and historical turnout patterns. I recommend targeted youth outreach in these areas.";
        } else if (msgLower.includes('youth') || msgLower.includes('young')) {
            reply = "Youth voters (18-25) make up 14% of the registered electorate but historically have only a 45% turnout rate. The main concerns cited in recent uploaded data are Employment and Education.";
        } else if (msgLower.includes('simulate') || msgLower.includes('predict') || msgLower.includes('what if')) {
            reply = "Running a simulation... If we increase youth voter turnout by just 5% in the northern constituencies, our models predict an overall +2.4% swing in our favor.";
        } else if (msgLower.includes('hi') || msgLower.includes('hello')) {
            reply = "Hello! I am GovAI, your predictive election assistant. You can ask me about at-risk booths, demographic trends, or to run a quick what-if simulation based on the uploaded CSV data.";
        } else if (msgLower.includes('csv') || msgLower.includes('upload') || msgLower.includes('data')) {
            reply = "The current dataset contains voters across multiple constituencies. All uploads have been successfully processed, and my predictive weights are fully calibrated to the latest entries.";
        } else {
            // Default intelligent fallback
            const fallbacks = [
                "That's an interesting question. Based on the current dataset, the key leading indicator for voting behavior seems to be correlated with the 'income' and 'education' columns.",
                "I've analyzed the booth statistics. Are you aware that constituencies with higher median ages have been shifting their primary concern toward Healthcare over the last 3 upload batches?",
                "I don't have a specific pre-calculated metric for that exact query, but my overall sentiment analysis on the voter base suggests a cautious but stable electorate.",
                "Let me cross-reference that. ... Done. The data supports focusing our next campaign push on Booths with historically low margins rather than safe seats."
            ];
            reply = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        }

        // Simulate AI thinking delay for realism
        setTimeout(() => {
            res.json({
                success: true,
                reply: reply
            });
        }, 800 + Math.random() * 1000); // 0.8s - 1.8s delay

    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to process chat message'
        });
    }
};

/**
 * Run a "What-If" simulation based on voter demographics and campaign adjustments
 */
exports.runSimulation = async (req, res) => {
    try {
        const { youthEngagement, ruralOutreach, economicReform, healthFocus } = req.body;

        // Baseline vote shares
        const baseline = [
            { name: 'Incumbent', share: 42 },
            { name: 'Challenger A', share: 35 },
            { name: 'Challenger B', share: 15 },
            { name: 'Others', share: 8 },
        ];

        // Impact coefficients (simplified for hackathon demo)
        const impacts = {
            youthEngagement: 0.18, // 1% engagement -> 0.18% gain
            ruralOutreach: 0.12,
            economicReform: 0.22,
            healthFocus: 0.08
        };

        const totalGain = (youthEngagement * impacts.youthEngagement) +
            (ruralOutreach * impacts.ruralOutreach) +
            (economicReform * impacts.economicReform) +
            (healthFocus * impacts.healthFocus);

        // Distribute the gains/losses
        const simulated = baseline.map(item => {
            let predicted = item.share;
            if (item.name === 'Incumbent') {
                predicted += totalGain;
            } else if (item.name === 'Challenger A') {
                predicted -= (totalGain * 0.65);
            } else {
                predicted -= (totalGain * (item.share / 23)); // Distribute rest proportionally
            }

            return {
                name: item.name,
                current: item.share,
                predicted: Math.max(0, Math.min(100, parseFloat(predicted.toFixed(2))))
            };
        });

        res.json({
            success: true,
            data: simulated,
            insight: totalGain > 0
                ? `Strategic adjustments predict a positive swing of ${totalGain.toFixed(1)}%.`
                : `Current strategy indicates a potential loss of ${Math.abs(totalGain).toFixed(1)}%. Adjust economic parameters.`
        });

    } catch (error) {
        console.error('Simulation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to run simulation'
        });
    }
};
