
import React from 'react';

const messages = [
    "Contacting the AI oracle...",
    "Analyzing keywords and skills...",
    "Comparing experience against requirements...",
    "Crafting the perfect summary...",
    "Optimizing bullet points for impact...",
    "Generating your tailored resume...",
    "Almost there, polishing the final draft..."
];

export const Loader: React.FC = () => {
    const [message, setMessage] = React.useState(messages[0]);

    React.useEffect(() => {
        const intervalId = setInterval(() => {
            setMessage(prevMessage => {
                const currentIndex = messages.indexOf(prevMessage);
                const nextIndex = (currentIndex + 1) % messages.length;
                return messages[nextIndex];
            });
        }, 2500);

        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center p-12 space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-lg font-medium text-gray-700 dark:text-gray-200 transition-opacity duration-500">
                {message}
            </p>
        </div>
    );
};