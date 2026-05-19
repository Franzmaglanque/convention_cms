'use client';

import { fetchSupplierWithProducts } from '@/api/supplier_api';
import { useAuthStore } from '@/store/useAuthStore';
import { 
    Button, 
    Card, 
    Container, 
    Stack, 
    Text, 
    Title, 
    ThemeIcon,
    Center,
    Box,
    Select,
    SegmentedControl
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates'; 
import { IconDownload, IconPackages, IconCalendar } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import dayjs from 'dayjs'; 

export default function SchemeSalesReport() {

    const { data: vendors, isError, isFetching, isLoading } = useQuery({
        queryKey: ['vendors-with-products'],
        queryFn: () => fetchSupplierWithProducts()
    });
    
    // Auth token for the API request
    const token = useAuthStore((state) => state.token);
    
    // State management
    const [selectedVendor, setSelectedVendor] = useState<string | null>('all');
    // const [selectedDate, setSelectedDate] = useState<Date | null>(null); // Changed from array to a single Date or null
    const [selectedDate, setSelectedDate] = useState('');

    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        if (!selectedVendor || !selectedDate) return; 
        setIsExporting(true);
        
        try {
            // Format the single selected date safely to YYYY-MM-DD
            const formattedDate = dayjs(selectedDate).format('YYYY-MM-DD');

            // Appended the single date as a query parameter
            const queryParams = new URLSearchParams({
                date: formattedDate
            }).toString();

            // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reports/sku/export/${selectedVendor}?${queryParams}`, {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reports/scheme-sales/${selectedVendor}/${formattedDate}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'x-account-session-token': token || ''
                }
            });
            
            if (!res.ok) throw new Error('Failed to generate report');

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            
            // Appended the single date string to the file name
            const fileName = selectedVendor === 'all' 
                ? `Products_Scheme_Report_All_Vendors_${formattedDate}.xlsx` 
                : `Products_Scheme_Report_Vendor_${selectedVendor}_${formattedDate}.xlsx`;
                
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
            
        } catch (error) {
            console.error('Export Error:', error);
        } finally {
            setIsExporting(false);
        }
    };

    // Disabled button if no vendor or no date is picked
    const isDownloadDisabled = !selectedVendor || !selectedDate;

    return (
        <Container size="sm" py="xl">
            <Card shadow="sm" radius="md" padding="xl" withBorder>
                <Stack align="center" gap="md" mb="xl">
                    <ThemeIcon size={64} radius="100%" variant="light" color="grape">
                        <IconPackages size={32} />
                    </ThemeIcon>
                    
                    <Center style={{ flexDirection: 'column' }}>
                        <Title order={2}>Scheme Sales Report</Title>
                        <Text c="dimmed" size="sm" ta="center" mt="xs">
                            Generate an Excel report of scheme sales by vendor for a specific date.
                        </Text>
                    </Center>
                </Stack>

                <Stack gap="lg">
                    <Box>
                        <Text fw={600} size="sm" mb="xs">Select Vendor</Text>
                        <Select
                            placeholder="Pick a vendor or select All"
                            // data={vendors}
                            data={vendors?.filter((v:any) => v.value !== 'all')}

                            value={selectedVendor}
                            onChange={setSelectedVendor}
                            searchable
                            nothingFoundMessage="No vendors found"
                            size="md"
                            radius="md"
                            checkIconPosition="right"
                        />
                    </Box>

                    {/* Updated to Single Date Input field */}
                    <Box>
                        {/* <Text fw={600} size="sm" mb="xs">Select Convention/Transaction Date</Text>
                        <DatePickerInput
                            label="Date"
                            description="Select the date for the report"
                            placeholder="Pick date"
                            value={selectedDate}
                            onChange={setSelectedDate} // Updates the single date state
                            leftSection={<IconCalendar size={18} stroke={1.5} />}
                            size="md"
                            radius="md"
                            clearable
                        /> */}

                        <Text fw={600} size="sm" mb="xs">Select Convention Day</Text>
                                                <SegmentedControl
                                                    value={selectedDate}
                                                    onChange={setSelectedDate}
                                                    data={[
                                                        { label: 'May 14 (Day 1)', value: '2026-05-14' },
                                                        { label: 'May 15 (Day 2)', value: '2026-05-15' },
                                                        { label: 'May 16 (Day 3)', value: '2026-05-16' },
                                                    ]}
                                                    size="md"
                                                    color="blue"
                                                    fullWidth
                                                />
                    </Box>

                    <Button 
                        size="lg"
                        leftSection={<IconDownload size={20} />} 
                        color="grape" 
                        onClick={handleExport}
                        loading={isExporting}
                        disabled={isDownloadDisabled} 
                        fullWidth
                    >
                        Download Excel Report
                    </Button>
                </Stack>
            </Card>
        </Container>
    );
}