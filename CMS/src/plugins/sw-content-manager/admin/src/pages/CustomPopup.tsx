import React from "react";
import "./Popup.css";

interface PopupProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    parentData:any
    sendDataToParent:any
}
const css  = `
    .popup-Wrap{ 
        display:none;       
    }
    .popup-Wrap{ 
        display:block;       
    }    
    .popup-Wrap .popupBox{
        max-width: 42rem;
        height: min-content;
        width: 100%;
        overflow: hidden;
        margin: 0 auto;
        display: flex
        ;
        flex-direction: column;
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        border-radius: 4px;
        background-color: #ffffff;
        box-shadow: 0px 2px 15px rgba(33, 33, 52, 0.1);
        z-index: 99;
    }
    .popup-Wrap .overlay{
        background-color: #32324d;
        position: fixed;
        inset: 0;
        z-index: 9;
        opacity: 0.2;
        left:0;
        right:0;
        width:100%;
        height:100%;
    }
    .popup-Wrap .popup-header {
        font-size: 1.8rem;
        line-height: 1.22;
        color: currentcolor;
        font-weight: 600;
        text-align: center;
        border-bottom: solid 1px #eaeaef;
        padding: 24px;
    }
    .popup-Wrap .popup-content{
        padding: 40px 24px;
        gap: 8px;
        align-items: center;
        flex-direction: column;
        display: flex;
    }
    .popup-footer {
        border-top: solid 1px #eaeaef;
        flex: 1;
        gap: 8px;
        align-items: center;
        justify-content: space-between;
        flex-direction: row;
        display: flex;
        padding: 16px;
    }
    .popup-Wrap button {
        height: 3.2rem;
        text-decoration: none;
        border: 1px solid #dcdce4;
        background: #ffffff;
        padding: 0 16px;
        width: 100%;
        border-radius: 4px;
        cursor: pointer;
        font-size: 1.2rem;
        line-height: 1.33;
        color: currentcolor;
        font-weight: 600;
    }
    .popup-Wrap button.btn-red{
        border: 1px solid #d02b20;
        background: #d02b20;
        color: #ffffff;
    }
    .popup-Wrap .popup-content p{
        font-size: 1.4rem;
        line-height: 1.43;
        color: currentcolor;
    }
`
const Popup: React.FC<PopupProps> = ({ isOpen, onClose, children,parentData,sendDataToParent }) => {
    const handleSubmit = (e: any) => {
        e.preventDefault();
        sendDataToParent(parentData); 
    };

    if (!isOpen) return null;
    return (
        <div className="popup-Wrap" onClick={onClose}>
            <style>
                {css}
            </style>
            <div className="overlay"></div>
            <div className="popupBox">
                <div className="popup-header">
                    {/* <button className="popup-close" onClick={onClose}>
                        ×
                    </button> */}
                    Confirmation
                </div>
                <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                    {children}
                </div>
                <div className="popup-footer">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
                    >
                        Cancel
                    </button>

                    <button onClick={handleSubmit}
                        type="submit"
                        className="btn-red"
                    >
                        Submit
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Popup;
