import React, { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};

export const DataProvider = ({ children }) => {
    // Initial state from localStorage to persist across reloads
    const [dataState, setDataState] = useState(() => {
        const initialState = {
            leads: localStorage.getItem('has_leads_data') === 'true',
            journey: localStorage.getItem('has_journey_data') === 'true',
            revenue: localStorage.getItem('has_revenue_data') === 'true',
            feedback: localStorage.getItem('has_feedback_data') === 'true',
            campaigns: localStorage.getItem('has_campaigns_data') === 'true',
            pitches: localStorage.getItem('has_pitches_data') === 'true',
            revenueData: null,
            feedbackData: null,
            leadsData: null,
            journeyData: null,
        };

        // Try to load persisted structured data
        try {
            const revData = localStorage.getItem('revenue_structured_data');
            if (revData) initialState.revenueData = JSON.parse(revData);

            const feedData = localStorage.getItem('feedback_structured_data');
            if (feedData) initialState.feedbackData = JSON.parse(feedData);

            const lData = localStorage.getItem('leads_structured_data');
            if (lData) initialState.leadsData = JSON.parse(lData);

            const jData = localStorage.getItem('journey_structured_data');
            if (jData) initialState.journeyData = JSON.parse(jData);
        } catch (e) {
            console.error('Failed to load persisted data:', e);
        }

        return initialState;
    });

    const uploadData = (type, data = null) => {
        setDataState(prev => {
            const newState = { ...prev, [type]: true };
            localStorage.setItem(`has_${type}_data`, 'true');

            // Store actual data if provided
            if (data) {
                if (type === 'revenue') {
                    newState.revenueData = data;
                    localStorage.setItem('revenue_structured_data', JSON.stringify(data));
                } else if (type === 'feedback') {
                    newState.feedbackData = data;
                    localStorage.setItem('feedback_structured_data', JSON.stringify(data));
                } else if (type === 'leads') {
                    newState.leadsData = data;
                    localStorage.setItem('leads_structured_data', JSON.stringify(data));
                } else if (type === 'journey') {
                    newState.journeyData = data;
                    localStorage.setItem('journey_structured_data', JSON.stringify(data));
                }
            }
            return newState;
        });
    };

    const clearData = () => {
        setDataState({
            leads: false,
            journey: false,
            revenue: false,
            feedback: false,
            campaigns: false,
            pitches: false,
            revenueData: null,
            feedbackData: null,
            leadsData: null,
            journeyData: null,
        });
        ['leads', 'journey', 'revenue', 'feedback', 'campaigns', 'pitches'].forEach(key => {
            localStorage.removeItem(`has_${key}_data`);
        });
        localStorage.removeItem('revenue_structured_data');
        localStorage.removeItem('feedback_structured_data');
        localStorage.removeItem('leads_structured_data');
        localStorage.removeItem('journey_structured_data');
    };

    return (
        <DataContext.Provider value={{ ...dataState, uploadData, clearData }}>
            {children}
        </DataContext.Provider>
    );
};
