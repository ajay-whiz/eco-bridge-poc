import * as React from 'react';

export default function DataTable(props: any) {
    const [page, setPage] = React.useState(0);
    const [rowsPerPage, setRowsPerPage] = React.useState(10);

    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
    };

    const rowClick = (data: any) => {
    };

    return (
        <>
            <div className="table-section-container" >
                <div className="table-section swire-small-scrollbar" >
                    <div className="table-header bg-grey-10">
                        {props?.columns.map((column: any) => (
                            <span className="heading-name paragraph-bold-12 Text-80"
                                dangerouslySetInnerHTML={{ __html: column.header }}>
                            </span>
                        ))}
                    </div >
                    <div className="table-body">
                        {props?.rows.map((row: any) => 
                            <div className="table-row">
                                {props?.columns?.map((column: any) => 
                                        props?.columns?.actionType == 'function' ? (
                                            <div className="table-data-row" onClick={() => rowClick(row)}>
                                                <span dangerouslySetInnerHTML={{ __html: column.header }} className="heading-name paragraph-bold-12 Text-80">
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="table-data-row">
                                                <span className="heading-name paragraph-bold-12 Text-80">
                                                    {row[column.field]}
                                                </span>
                                            </div>
                                        )
                                )}
                            </div>
                        )}
                    </div>
                </div >
            </div >
        </>
    );
}
