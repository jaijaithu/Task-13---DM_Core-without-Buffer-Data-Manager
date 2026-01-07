import React, { useEffect, useRef, useState } from 'react'
import Manager_sidebar from '../Manager_sidebar'
import Manager_topbar from '../Manager_topbar'
import Breadcrumb from '../../Team_Lead/Schedule/Common/BreadCrumb'
import axios from 'axios'
import config from '../../../utils/config'
import { toast } from 'react-toastify'
import { FaCheck, FaCheckCircle, FaChevronRight, FaClosedCaptioning, FaEnvelope, FaFileAlt, FaPhoneAlt, FaPlus, FaPlusCircle, FaRegCheckCircle, FaRegFile, FaRegFileAlt, FaRegFileCode, FaRegPlusSquare, FaRegTimesCircle, FaSearch, FaSortDown, FaSortUp, FaSyncAlt, FaTimes, FaUserAlt } from 'react-icons/fa'

export default function  () {
    const tableRef = useRef()
    const userId = localStorage.getItem('user_id')
    const [clientFilter, setClientFilter] = useState([])
    const [clients, setClients] = useState([])
    const [categoryFilter, setCategoryFilter] = useState('');
    const [categories,setCategories] = useState([])
    const [leads, setLeads] = useState([])
    const [search, setSearch] = useState('')

    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [itemPerPage, setItemPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const fetchClients = async () => {
            try {
            const clientRes = await axios.get(`${config.baseurl}get_clients/?user_id=${userId}`);
            console.log('Client Res', clientRes.data);

            if (clientRes.status === 200) {
                setClients(clientRes.data.data);
            } else {
                toast.error('Something went wrong');
            }
            } catch (error) {
            console.error('Failed to fetch error:', error);
            toast.error('Failed to fetch client data');
            }
        };
        fetchClients();
    }, [userId]);

    useEffect(() => {
        const fetchCategories = async () => {
        try {
            if(clientFilter){
                console.log('ClientFilter', clientFilter)
                const categoryRes = await axios.get(`${config.baseurl}/get_lead_category/?client_id=${clientFilter}`)
                console.log('category res', categoryRes.data)
                setCategories(categoryRes.data.data)
            }else{
                setCategories([])
            }
        }catch(error){
            console.error('Failed to fetch categories:', error)
            toast.error('Failed to fetch category')
        }
        }
        fetchCategories()
    },[clientFilter])
    console.log('category list', categories)


    useEffect(() => {
        const fetchLeadsForAllClients = async () => {
            try {
                const leadRes = clients.map(client => {
                console.log('Fetching leads for client:', client.id);  // 👈 ADD HERE
                return axios.get(`${config.baseurl}get_client_leads/`, {
                    params: {
                        client_id: client.id,
                    },
                });
                });

                const responses = await Promise.all(leadRes);
                console.log('response', responses)
                const allLeads = responses.flatMap(res => res.data.data || []);
                console.log('allLeads', allLeads)
                setLeads(allLeads);
            } catch (error) {
                console.error('Error fetching leads:', error);
                toast.error('Error fetching leads');
            }
            };

        if (clients.length > 0) {
            fetchLeadsForAllClients();
        }
    }, [userId, clients]);

    // 👇 this will show leads after state update
    useEffect(() => {
        console.log('Updated Leads:', leads);
    }, [leads]);

    const handleSort = (key) => {
        setSortConfig((prev) => ({
            key, 
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }))
    }

    const sortedData = [...leads].sort((a,b) => {
        if(!sortConfig.key)
            return 0

        let aValue =''
        let bValue = ''

        switch(sortConfig.key) {
            case 'allocation_date':
                aValue = a.allocate_date || ''
                bValue = b.allocate_date || ''
                break
            case 'name':
                aValue = a.lead.name || ''
                bValue = b.lead.name || ''
                break
            case 'lead_status':
                aValue = a.lead_status || ''
                bValue = b.lead_status || ''
                break
            default:
                aValue = a[sortConfig.key] || ''
                bValue = b[sortConfig.key] || ''
        }
        if(aValue > bValue) return sortConfig.direction === 'asc' ? -1 : 1
        if(aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
    })

    const filteredData = sortedData.filter((items) => {
        const searchLower = search.toLowerCase()
        return(
            (items.allocate_date || '').toLowerCase().includes(searchLower) ||
            (items.lead.status || '').toLowerCase().includes(searchLower) ||
            (items.lead.name || '').toLowerCase().includes(searchLower) ||
            (items.lead.email || '').toLowerCase().includes(searchLower) ||
            (items.lead.contact || '').toLowerCase().includes(searchLower) ||
            (items.allocate_date || '').toLowerCase().includes(searchLower) ||
            (items.lead_status || '').toLowerCase().includes(searchLower)
        )
    })

    const startIndex = (currentPage - 1) * itemPerPage
    const pagination = filteredData.slice(startIndex, startIndex + itemPerPage)
    const totalPages = Math.ceil(filteredData.length / itemPerPage)

  return (
    <div className='flex'>
        <div className='md:w-52 md:fixed h-screen bg-[#191c24]'>
            <Manager_sidebar/>
        </div>

        <div className='md:ml-52 w-full min-h-screen bg-black flex flex-col'>
            <Manager_topbar/>
            <Breadcrumb
                items={[
                    {label: 'Dashboard', path:'/data_manager_dashboard'},
                    {label: 'Clients', path:'/data_manager_clients'},
                ]}
            />

            <div className='p-6'>
                <div className='rounded-xl p-6 bg-[#191c24] shadow-xl'>
                    <div className='flex flex-col md:flex-row justify-between items-center text-center mb-6'>
                        <h2 className='text-xl font-semibold text-white mb-3 md:mb-0'>
                            Search Section
                        </h2>
                    </div>

                    <div className='mb-6'>
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-center gap-4 p-4 rounded-lg shadow-lg'>
                            <button
                                // onClick={handleRefresh}
                                className='flex items-center justify-center bg-gray-700 hover:bg-gray-800 text-white p-2 rounded-full shadow-md'
                                title='Refresh'
                            >
                                <FaSyncAlt className='text-lg'/>
                            </button>

                            <select
                                value={clientFilter}
                                onChange={(e) => {
                                    setClientFilter(e.target.value)
                                    setCategoryFilter('')
                                }}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            >
                                <option value="">Select Client</option>
                                {clients.map((client) => (
                                    <option id={client.id} value={client.id}>{client.client_name}</option>
                                ))}
                            </select>

                            <select
                                value={categoryFilter}
                                disable={!clientFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className='bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white w-full'
                            >
                                <option value="">Select Category</option>
                                {categories.map((cat) => (
                                    <option id={cat.id} value={cat.id}>{cat.lead_collection_for}</option>
                                ))}
                            </select>

                            <button
                                // onClick={handleFilter}
                                className='border border-blue-500 rounded-lg px-4 py-2 justify-between items-center text-center text-white'
                            >
                                <FaSearch/>
                            </button>
                        </div>
                    </div>

                    <div className='flex flex-row justify-between items-center mb-4 gap-3'>
                        <div className='flex items-center text-sm text-white gap-2'>
                            <select value={itemPerPage}
                                onChange={(e) => setItemPerPage(Number(e.target.value))}
                                className='px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white'>
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </select>
                        </div>

                        <div className='relative w-full md:w-1/3'>
                            <input type="text" placeholder='Search...' value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className='w-full px-3 py-2 text-white rounded-lg bg-gray-800 border border-gray-700' />

                            {search &&  (
                                <button
                                type='buttom' onClick={() => setSearch('')}
                                className='absolute right-2 top-1 ml-2 px-2 py-1 text-white bg-red-500 hover:bg-red-600 rounded-md mdi mdi-close cursor-pointer'/>
                            )}
                        </div>
                    </div>

                    <div ref={tableRef} className="overflow-x-auto mb-6">
                        <table className="min-w-full text-sm border border-gray-500 rounded-xl overflow-hidden text-white">
                            <thead className="bg-gray-800 text-gray-400">
                                <tr>
                                    <th className="py-2 px-3 whitespace-nowrap rounded-tl-xl">No</th>
                                    <th className="py-2 px-3 whitespace-nowrap">Follow Up</th>
                                    <th className="py-2 px-3 whitespace-nowrap">
                                        <div
                                            className="flex justify-center items-center text-center gap-1 cursor-pointer select-none"
                                            onClick={() => handleSort('allocated_date')}
                                        >
                                            Allocation Status{' '}
                                            {sortConfig.key === 'allocated_date' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : (
                                            <FaSortDown />
                                            )}
                                        </div>
                                    </th>
                                    <th className="py-2 px-3 whitespace-nowrap">
                                        <div
                                            className="flex justify-center items-center text-center gap-1 cursor-pointer select-none"
                                            onClick={() => handleSort('name')}
                                        >
                                            Lead Status{' '}
                                            {sortConfig.key === 'name' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : (
                                            <FaSortDown />
                                            )}
                                        </div>
                                    </th>
                                    <th className="py-2 px-3 whitespace-nowrap rounded-tr-xl">
                                        <div
                                            className="flex justify-center items-center text-center gap-1 cursor-pointer select-none"
                                            onClick={() => handleSort('lead_status')}
                                        >
                                            Current Status{' '}
                                            {sortConfig.key === 'lead_status' ? (
                                                sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />
                                            ) : (
                                            <FaSortDown />
                                            )}
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-[#191c24]">
                                {pagination.length > 0 ? (
                                    pagination.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="text-center border-b border-gray-700 hover:bg-gray-800/30 transition"
                                        >
                                            <td className="px-3 py-3 whitespace-nowrap">{index + 1}</td>
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                <button className="border border-blue-700 p-1 rounded-md hover:bg-blue-700/50 text-blue-700">
                                                    <FaFileAlt />
                                                </button>
                                            </td>
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                <div className="items-center gap-2">
                                                <div>
                                                    {item.assign_date}
                                                    <br />
                                                    <span className="flex flex-row items-center gap-2">
                                                    <span className="text-gray-300">Status:</span>
                                                    {item.databank?.lead_status === "Opened" && (
                                                        <FaRegFileAlt className="text-green-400 mt-1" />
                                                    )}
                                                    {item.databank?.lead_status === "Allocated" && (
                                                        <FaRegCheckCircle className="text-green-400 mt-1" />
                                                    )}
                                                    {/* Optional extra conditions */}
                                                    {item.databank?.lead_status === "Closed" && (
                                                        <FaRegTimesCircle className="text-green-400 mt-1" />
                                                    )}
                                                    {item.databank?.lead_status === "Joined" && (
                                                        <FaPlusCircle className="text-green-400 mt-1" />
                                                    )}
                                                    <span className="capitalize">{item.databank?.lead_status}</span>
                                                    </span>
                                                </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-3 whitespace-nowrap">
                                                <div className='flex flex-col gap-2'>
                                                    <span>
                                                        <FaUserAlt className='inline mr-2'/>
                                                        {item.databank?.lead?.name || 'N/A'}
                                                    </span>
                                                    <span>
                                                        <FaEnvelope className='inline mr-2'/>
                                                        {item.databank?.lead?.email || 'N/A'}
                                                    </span>
                                                    <span>
                                                        <FaPhoneAlt className='inline mr-2'/>
                                                        {item.databank?.lead?.contact || 'N/A'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-3 py-3 whitespace-nowrap">

                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="text-center text-gray-400 py-4">
                                            No Lead Data Found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}
