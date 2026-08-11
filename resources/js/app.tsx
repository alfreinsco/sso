import { createInertiaApp } from '@inertiajs/react';

createInertiaApp<{ name: string }>({
    title: (title, page) => {
        const appName =
            typeof page.props.name === 'string' ? page.props.name : 'SSO';

        return title ? `${title} - ${appName}` : appName;
    },
    progress: {
        color: '#2563EB',
    },
});
