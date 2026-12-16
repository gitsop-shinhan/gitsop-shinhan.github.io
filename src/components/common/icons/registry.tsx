'use client';

import { forwardRef } from 'react';
import type { ComponentType, SVGProps } from 'react';
import AccountBookOutlinedSvg from '@/assets/icons/hddn/AccountBookOutlined.svg';
import AimOutlinedSvg from '@/assets/icons/hddn/AimOutlined.svg';
import AlertOutlinedSvg from '@/assets/icons/hddn/AlertOutlined.svg';
import AlignCenterOutlinedSvg from '@/assets/icons/hddn/AlignCenterOutlined.svg';
import AlignLeftOutlinedSvg from '@/assets/icons/hddn/AlignLeftOutlined.svg';
import AlignRightOutlinedSvg from '@/assets/icons/hddn/AlignRightOutlined.svg';
import ApartmentOutlinedSvg from '@/assets/icons/hddn/ApartmentOutlined.svg';
import ApiOutlinedSvg from '@/assets/icons/hddn/ApiOutlined.svg';
import AppstoreAddOutlinedSvg from '@/assets/icons/hddn/AppstoreAddOutlined.svg';
import AppstoreOutlinedSvg from '@/assets/icons/hddn/AppstoreOutlined.svg';
import ArchiveOutlinedSvg from '@/assets/icons/hddn/ArchiveOutlined.svg';
import AreaChartOutlinedSvg from '@/assets/icons/hddn/AreaChartOutlined.svg';
import ArrowDownOutlinedSvg from '@/assets/icons/hddn/ArrowDownOutlined.svg';
import ArrowLeftOutlinedSvg from '@/assets/icons/hddn/ArrowLeftOutlined.svg';
import ArrowRightOutlinedSvg from '@/assets/icons/hddn/ArrowRightOutlined.svg';
import ArrowUpOutlinedSvg from '@/assets/icons/hddn/ArrowUpOutlined.svg';
import AudioMutedOutlinedSvg from '@/assets/icons/hddn/AudioMutedOutlined.svg';
import AudioOutlinedSvg from '@/assets/icons/hddn/AudioOutlined.svg';
import AuditOutlinedSvg from '@/assets/icons/hddn/AuditOutlined.svg';
import BackwardOutlinedSvg from '@/assets/icons/hddn/BackwardOutlined.svg';
import BankOutlinedSvg from '@/assets/icons/hddn/BankOutlined.svg';
import BarChartOutlinedSvg from '@/assets/icons/hddn/BarChartOutlined.svg';
import BarcodeOutlinedSvg from '@/assets/icons/hddn/BarcodeOutlined.svg';
import BarsOutlinedSvg from '@/assets/icons/hddn/BarsOutlined.svg';
import BellOutlinedSvg from '@/assets/icons/hddn/BellOutlined.svg';
import BgColorsOutlinedSvg from '@/assets/icons/hddn/BgColorsOutlined.svg';
import BlockOutlinedSvg from '@/assets/icons/hddn/BlockOutlined.svg';
import BoldOutlinedSvg from '@/assets/icons/hddn/BoldOutlined.svg';
import BorderBottomOutlinedSvg from '@/assets/icons/hddn/BorderBottomOutlined.svg';
import BorderHorizontalOutlinedSvg from '@/assets/icons/hddn/BorderHorizontalOutlined.svg';
import BorderInnerOutlinedSvg from '@/assets/icons/hddn/BorderInnerOutlined.svg';
import BorderLeftOutlinedSvg from '@/assets/icons/hddn/BorderLeftOutlined.svg';
import BorderlessTableOutlinedSvg from '@/assets/icons/hddn/BorderlessTableOutlined.svg';
import BorderOuterOutlinedSvg from '@/assets/icons/hddn/BorderOuterOutlined.svg';
import BorderOutlinedSvg from '@/assets/icons/hddn/BorderOutlined.svg';
import BorderRightOutlinedSvg from '@/assets/icons/hddn/BorderRightOutlined.svg';
import BorderTopOutlinedSvg from '@/assets/icons/hddn/BorderTopOutlined.svg';
import BorderVerticleOutlinedSvg from '@/assets/icons/hddn/BorderVerticleOutlined.svg';
import BoxPlotOutlinedSvg from '@/assets/icons/hddn/BoxPlotOutlined.svg';
import BranchesOutlinedSvg from '@/assets/icons/hddn/BranchesOutlined.svg';
import BugOutlinedSvg from '@/assets/icons/hddn/BugOutlined.svg';
import BuildOutlinedSvg from '@/assets/icons/hddn/BuildOutlined.svg';
import BulbOutlinedSvg from '@/assets/icons/hddn/BulbOutlined.svg';
import CalculatorOutlinedSvg from '@/assets/icons/hddn/CalculatorOutlined.svg';
import CalendarOutlinedSvg from '@/assets/icons/hddn/CalendarOutlined.svg';
import CameraOutlinedSvg from '@/assets/icons/hddn/CameraOutlined.svg';
import CaretDownOutlinedSvg from '@/assets/icons/hddn/CaretDownOutlined.svg';
import CarOutlinedSvg from '@/assets/icons/hddn/CarOutlined.svg';
import CarryOutOutlinedSvg from '@/assets/icons/hddn/CarryOutOutlined.svg';
import CheckCircleFilledSvg from '@/assets/icons/hddn/CheckCircleFilled.svg';
import CheckCircleOutlinedSvg from '@/assets/icons/hddn/CheckCircleOutlined.svg';
import CheckOutlinedSvg from '@/assets/icons/hddn/CheckOutlined.svg';
import CheckSquareOutlinedSvg from '@/assets/icons/hddn/CheckSquareOutlined.svg';
import CiCircleOutlinedSvg from '@/assets/icons/hddn/CiCircleOutlined.svg';
import CiOutlinedSvg from '@/assets/icons/hddn/CiOutlined.svg';
import ClearOutlinedSvg from '@/assets/icons/hddn/ClearOutlined.svg';
import ClockCircleOutlinedSvg from '@/assets/icons/hddn/ClockCircleOutlined.svg';
import CloseCircleFilledSvg from '@/assets/icons/hddn/CloseCircleFilled.svg';
import CloseCircleOutlinedSvg from '@/assets/icons/hddn/CloseCircleOutlined.svg';
import CloseOutlinedSvg from '@/assets/icons/hddn/CloseOutlined.svg';
import CloseSquareOutlinedSvg from '@/assets/icons/hddn/CloseSquareOutlined.svg';
import CloudDownloadOutlinedSvg from '@/assets/icons/hddn/CloudDownloadOutlined.svg';
import CloudOutlinedSvg from '@/assets/icons/hddn/CloudOutlined.svg';
import CloudServerOutlinedSvg from '@/assets/icons/hddn/CloudServerOutlined.svg';
import CloudSyncOutlinedSvg from '@/assets/icons/hddn/CloudSyncOutlined.svg';
import ClusterOutlinedSvg from '@/assets/icons/hddn/ClusterOutlined.svg';
import CodeOutlinedSvg from '@/assets/icons/hddn/CodeOutlined.svg';
import CoffeeOutlinedSvg from '@/assets/icons/hddn/CoffeeOutlined.svg';
import ColumnHeightOutlinedSvg from '@/assets/icons/hddn/ColumnHeightOutlined.svg';
import ColumnWidthOutlinedSvg from '@/assets/icons/hddn/ColumnWidthOutlined.svg';
import CommentOutlinedSvg from '@/assets/icons/hddn/CommentOutlined.svg';
import CompassOutlinedSvg from '@/assets/icons/hddn/CompassOutlined.svg';
import CompressOutlinedSvg from '@/assets/icons/hddn/CompressOutlined.svg';
import ConsoleSqlOutlinedSvg from '@/assets/icons/hddn/ConsoleSqlOutlined.svg';
import ContactsOutlinedSvg from '@/assets/icons/hddn/ContactsOutlined.svg';
import ContainerOutlinedSvg from '@/assets/icons/hddn/ContainerOutlined.svg';
import ControlOutlinedSvg from '@/assets/icons/hddn/ControlOutlined.svg';
import CopyOutlinedSvg from '@/assets/icons/hddn/CopyOutlined.svg';
import CopyrightCircleOutlinedSvg from '@/assets/icons/hddn/CopyrightCircleOutlined.svg';
import CopyrightOutlinedSvg from '@/assets/icons/hddn/CopyrightOutlined.svg';
import CreditCardOutlinedSvg from '@/assets/icons/hddn/CreditCardOutlined.svg';
import CrownOutlinedSvg from '@/assets/icons/hddn/CrownOutlined.svg';
import CustomerServiceOutlinedSvg from '@/assets/icons/hddn/CustomerServiceOutlined.svg';
import DashboardOutlinedSvg from '@/assets/icons/hddn/DashboardOutlined.svg';
import DashOutlinedSvg from '@/assets/icons/hddn/DashOutlined.svg';
import DatabaseOutlinedSvg from '@/assets/icons/hddn/DatabaseOutlined.svg';
import DeleteColumnOutlinedSvg from '@/assets/icons/hddn/DeleteColumnOutlined.svg';
import DeleteOutlinedSvg from '@/assets/icons/hddn/DeleteOutlined.svg';
import DeleteRowOutlinedSvg from '@/assets/icons/hddn/DeleteRowOutlined.svg';
import DeliveredProcedureOutlinedSvg from '@/assets/icons/hddn/DeliveredProcedureOutlined.svg';
import DeploymentUnitOutlinedSvg from '@/assets/icons/hddn/DeploymentUnitOutlined.svg';
import DesktopOutlinedSvg from '@/assets/icons/hddn/DesktopOutlined.svg';
import DiffOutlinedSvg from '@/assets/icons/hddn/DiffOutlined.svg';
import DisconnectOutlinedSvg from '@/assets/icons/hddn/DisconnectOutlined.svg';
import DislikeOutlinedSvg from '@/assets/icons/hddn/DislikeOutlined.svg';
import DollarCircleOutlinedSvg from '@/assets/icons/hddn/DollarCircleOutlined.svg';
import DollarOutlinedSvg from '@/assets/icons/hddn/DollarOutlined.svg';
import DotChartOutlinedSvg from '@/assets/icons/hddn/DotChartOutlined.svg';
import DoubleLeftOutlinedSvg from '@/assets/icons/hddn/DoubleLeftOutlined.svg';
import DoubleRightOutlinedSvg from '@/assets/icons/hddn/DoubleRightOutlined.svg';
import DownCircleOutlinedSvg from '@/assets/icons/hddn/DownCircleOutlined.svg';
import DownloadOutlinedSvg from '@/assets/icons/hddn/DownloadOutlined.svg';
import DownOutlinedSvg from '@/assets/icons/hddn/DownOutlined.svg';
import DownSquareOutlinedSvg from '@/assets/icons/hddn/DownSquareOutlined.svg';
import DragOutlinedSvg from '@/assets/icons/hddn/DragOutlined.svg';
import EditOutlinedSvg from '@/assets/icons/hddn/EditOutlined.svg';
import EllipsisOutlinedSvg from '@/assets/icons/hddn/EllipsisOutlined.svg';
import EnterOutlinedSvg from '@/assets/icons/hddn/EnterOutlined.svg';
import EnvironmentOutlinedSvg from '@/assets/icons/hddn/EnvironmentOutlined.svg';
import EuroCircleOutlinedSvg from '@/assets/icons/hddn/EuroCircleOutlined.svg';
import EuroOutlinedSvg from '@/assets/icons/hddn/EuroOutlined.svg';
import ExceptionOutlinedSvg from '@/assets/icons/hddn/ExceptionOutlined.svg';
import ExclamationCircleOutlinedSvg from '@/assets/icons/hddn/ExclamationCircleOutlined.svg';
import ExclamationOutlinedSvg from '@/assets/icons/hddn/ExclamationOutlined.svg';
import ExpandAltOutlinedSvg from '@/assets/icons/hddn/ExpandAltOutlined.svg';
import ExpandOutlinedSvg from '@/assets/icons/hddn/ExpandOutlined.svg';
import ExperimentOutlinedSvg from '@/assets/icons/hddn/ExperimentOutlined.svg';
import ExportOutlinedSvg from '@/assets/icons/hddn/ExportOutlined.svg';
import EyeInvisibleOutlinedSvg from '@/assets/icons/hddn/EyeInvisibleOutlined.svg';
import EyeOutlinedSvg from '@/assets/icons/hddn/EyeOutlined.svg';
import FallOutlinedSvg from '@/assets/icons/hddn/FallOutlined.svg';
import FastBackwardOutlinedSvg from '@/assets/icons/hddn/FastBackwardOutlined.svg';
import FastForwardOutlinedSvg from '@/assets/icons/hddn/FastForwardOutlined.svg';
import FieldBinaryOutlinedSvg from '@/assets/icons/hddn/FieldBinaryOutlined.svg';
import FieldNumberOutlinedSvg from '@/assets/icons/hddn/FieldNumberOutlined.svg';
import FieldStringOutlinedSvg from '@/assets/icons/hddn/FieldStringOutlined.svg';
import FieldTimeOutlinedSvg from '@/assets/icons/hddn/FieldTimeOutlined.svg';
import FileAddOutlinedSvg from '@/assets/icons/hddn/FileAddOutlined.svg';
import FileDoneOutlinedSvg from '@/assets/icons/hddn/FileDoneOutlined.svg';
import FileExcelOutlinedSvg from '@/assets/icons/hddn/FileExcelOutlined.svg';
import FileExclamationOutlinedSvg from '@/assets/icons/hddn/FileExclamationOutlined.svg';
import FileGifOutlinedSvg from '@/assets/icons/hddn/FileGifOutlined.svg';
import FileImageOutlinedSvg from '@/assets/icons/hddn/FileImageOutlined.svg';
import FileJpgOutlinedSvg from '@/assets/icons/hddn/FileJpgOutlined.svg';
import FileMarkdownOutlinedSvg from '@/assets/icons/hddn/FileMarkdownOutlined.svg';
import FileOutlinedSvg from '@/assets/icons/hddn/FileOutlined.svg';
import FilePdfOutlinedSvg from '@/assets/icons/hddn/FilePdfOutlined.svg';
import FilePptOutlinedSvg from '@/assets/icons/hddn/FilePptOutlined.svg';
import FileProtectOutlinedSvg from '@/assets/icons/hddn/FileProtectOutlined.svg';
import FileSearchOutlinedSvg from '@/assets/icons/hddn/FileSearchOutlined.svg';
import FileSyncOutlinedSvg from '@/assets/icons/hddn/FileSyncOutlined.svg';
import FileTextOutlinedSvg from '@/assets/icons/hddn/FileTextOutlined.svg';
import FileUnknownOutlinedSvg from '@/assets/icons/hddn/FileUnknownOutlined.svg';
import FileWordOutlinedSvg from '@/assets/icons/hddn/FileWordOutlined.svg';
import FileZipOutlinedSvg from '@/assets/icons/hddn/FileZipOutlined.svg';
import FilterFilledSvg from '@/assets/icons/hddn/FilterFilled.svg';
import FilterOutlinedSvg from '@/assets/icons/hddn/FilterOutlined.svg';
import FireOutlinedSvg from '@/assets/icons/hddn/FireOutlined.svg';
import FlagOutlinedSvg from '@/assets/icons/hddn/FlagOutlined.svg';
import FolderAddOutlinedSvg from '@/assets/icons/hddn/FolderAddOutlined.svg';
import FolderOpenOutlinedSvg from '@/assets/icons/hddn/FolderOpenOutlined.svg';
import FolderOutlinedSvg from '@/assets/icons/hddn/FolderOutlined.svg';
import FolderViewOutlinedSvg from '@/assets/icons/hddn/FolderViewOutlined.svg';
import FontColorsOutlinedSvg from '@/assets/icons/hddn/FontColorsOutlined.svg';
import FontSizeOutlinedSvg from '@/assets/icons/hddn/FontSizeOutlined.svg';
import ForkOutlinedSvg from '@/assets/icons/hddn/ForkOutlined.svg';
import FormatPainterOutlinedSvg from '@/assets/icons/hddn/FormatPainterOutlined.svg';
import FormOutlinedSvg from '@/assets/icons/hddn/FormOutlined.svg';
import ForwardOutlinedSvg from '@/assets/icons/hddn/ForwardOutlined.svg';
import FrownOutlinedSvg from '@/assets/icons/hddn/FrownOutlined.svg';
import FullscreenExitOutlinedSvg from '@/assets/icons/hddn/FullscreenExitOutlined.svg';
import FullscreenOutlinedSvg from '@/assets/icons/hddn/FullscreenOutlined.svg';
import FunctionOutlinedSvg from '@/assets/icons/hddn/FunctionOutlined.svg';
import FundOutlinedSvg from '@/assets/icons/hddn/FundOutlined.svg';
import FundProjectionScreenOutlinedSvg from '@/assets/icons/hddn/FundProjectionScreenOutlined.svg';
import FundViewOutlinedSvg from '@/assets/icons/hddn/FundViewOutlined.svg';
import FunnelPlotOutlinedSvg from '@/assets/icons/hddn/FunnelPlotOutlined.svg';
import GatewayOutlinedSvg from '@/assets/icons/hddn/GatewayOutlined.svg';
import GifOutlinedSvg from '@/assets/icons/hddn/GifOutlined.svg';
import GiftOutlinedSvg from '@/assets/icons/hddn/GiftOutlined.svg';
import GlobalOutlinedSvg from '@/assets/icons/hddn/GlobalOutlined.svg';
import GoBackOutlinedSvg from '@/assets/icons/hddn/GoBackOutlined.svg';
import GoForwardOutlinedSvg from '@/assets/icons/hddn/GoForwardOutlined.svg';
import GoldOutlinedSvg from '@/assets/icons/hddn/GoldOutlined.svg';
import GroupOutlinedSvg from '@/assets/icons/hddn/GroupOutlined.svg';
import HddOutlinedSvg from '@/assets/icons/hddn/HddOutlined.svg';
import HeartOutlinedSvg from '@/assets/icons/hddn/HeartOutlined.svg';
import HeatMapOutlinedSvg from '@/assets/icons/hddn/HeatMapOutlined.svg';
import HighlightOutlinedSvg from '@/assets/icons/hddn/HighlightOutlined.svg';
import HistoryOutlinedSvg from '@/assets/icons/hddn/HistoryOutlined.svg';
import HolderOutlinedSvg from '@/assets/icons/hddn/HolderOutlined.svg';
import HourglassOutlinedSvg from '@/assets/icons/hddn/HourglassOutlined.svg';
import IdcardOutlinedSvg from '@/assets/icons/hddn/IdcardOutlined.svg';
import ImportOutlinedSvg from '@/assets/icons/hddn/ImportOutlined.svg';
import InboxOutlinedSvg from '@/assets/icons/hddn/InboxOutlined.svg';
import InfoCircleFilledSvg from '@/assets/icons/hddn/InfoCircleFilled.svg';
import InfoCircleOutlinedSvg from '@/assets/icons/hddn/InfoCircleOutlined.svg';
import InfoOutlinedSvg from '@/assets/icons/hddn/InfoOutlined.svg';
import InsertRowAboveOutlinedSvg from '@/assets/icons/hddn/InsertRowAboveOutlined.svg';
import InsertRowBelowOutlinedSvg from '@/assets/icons/hddn/InsertRowBelowOutlined.svg';
import InsertRowLeftOutlinedSvg from '@/assets/icons/hddn/InsertRowLeftOutlined.svg';
import InsertRowRightOutlinedSvg from '@/assets/icons/hddn/InsertRowRightOutlined.svg';
import InsuranceOutlinedSvg from '@/assets/icons/hddn/InsuranceOutlined.svg';
import InteractionOutlinedSvg from '@/assets/icons/hddn/InteractionOutlined.svg';
import IssuesCloseOutlinedSvg from '@/assets/icons/hddn/IssuesCloseOutlined.svg';
import ItalicOutlinedSvg from '@/assets/icons/hddn/ItalicOutlined.svg';
import KeyOutlinedSvg from '@/assets/icons/hddn/KeyOutlined.svg';
import LaptopOutlinedSvg from '@/assets/icons/hddn/LaptopOutlined.svg';
import LeftCircleOutlinedSvg from '@/assets/icons/hddn/LeftCircleOutlined.svg';
import LeftOutlinedSvg from '@/assets/icons/hddn/LeftOutlined.svg';
import LeftSquareOutlinedSvg from '@/assets/icons/hddn/LeftSquareOutlined.svg';
import LikeOutlinedSvg from '@/assets/icons/hddn/LikeOutlined.svg';
import LineChartOutlinedSvg from '@/assets/icons/hddn/LineChartOutlined.svg';
import LineHeightOutlinedSvg from '@/assets/icons/hddn/LineHeightOutlined.svg';
import LineOutlinedSvg from '@/assets/icons/hddn/LineOutlined.svg';
import LinkOutlinedSvg from '@/assets/icons/hddn/LinkOutlined.svg';
import Loading3QuartersOutlinedSvg from '@/assets/icons/hddn/Loading3QuartersOutlined.svg';
import LoadingOutlinedSvg from '@/assets/icons/hddn/LoadingOutlined.svg';
import LockOutlinedSvg from '@/assets/icons/hddn/LockOutlined.svg';
import LoginOutlinedSvg from '@/assets/icons/hddn/LoginOutlined.svg';
import LogoutOutlinedSvg from '@/assets/icons/hddn/LogoutOutlined.svg';
import MacCommandOutlinedSvg from '@/assets/icons/hddn/MacCommandOutlined.svg';
import MailOutlinedSvg from '@/assets/icons/hddn/MailOutlined.svg';
import ManOutlinedSvg from '@/assets/icons/hddn/ManOutlined.svg';
import MedicineBoxOutlinedSvg from '@/assets/icons/hddn/MedicineBoxOutlined.svg';
import MehOutlinedSvg from '@/assets/icons/hddn/MehOutlined.svg';
import MenuFoldOutlinedSvg from '@/assets/icons/hddn/MenuFoldOutlined.svg';
import MenuOutlinedSvg from '@/assets/icons/hddn/MenuOutlined.svg';
import MenuUnfoldOutlinedSvg from '@/assets/icons/hddn/MenuUnfoldOutlined.svg';
import MergeCellsOutlinedSvg from '@/assets/icons/hddn/MergeCellsOutlined.svg';
import MergeOutlinedSvg from '@/assets/icons/hddn/MergeOutlined.svg';
import MessageOutlinedSvg from '@/assets/icons/hddn/MessageOutlined.svg';
import MinusCircleOutlinedSvg from '@/assets/icons/hddn/MinusCircleOutlined.svg';
import MinusOutlinedSvg from '@/assets/icons/hddn/MinusOutlined.svg';
import MinusSquareOutlinedSvg from '@/assets/icons/hddn/MinusSquareOutlined.svg';
import MobileOutlinedSvg from '@/assets/icons/hddn/MobileOutlined.svg';
import MoneyCollectOutlinedSvg from '@/assets/icons/hddn/MoneyCollectOutlined.svg';
import MonitorOutlinedSvg from '@/assets/icons/hddn/MonitorOutlined.svg';
import MoonOutlinedSvg from '@/assets/icons/hddn/MoonOutlined.svg';
import MoreOutlinedSvg from '@/assets/icons/hddn/MoreOutlined.svg';
import NodeCollapseOutlinedSvg from '@/assets/icons/hddn/NodeCollapseOutlined.svg';
import NodeExpandOutlinedSvg from '@/assets/icons/hddn/NodeExpandOutlined.svg';
import NodeIndexOutlinedSvg from '@/assets/icons/hddn/NodeIndexOutlined.svg';
import NotificationOutlinedSvg from '@/assets/icons/hddn/NotificationOutlined.svg';
import NumberOutlinedSvg from '@/assets/icons/hddn/NumberOutlined.svg';
import OneToOneOutlinedSvg from '@/assets/icons/hddn/OneToOneOutlined.svg';
import OrderedListOutlinedSvg from '@/assets/icons/hddn/OrderedListOutlined.svg';
import PaperClipOutlinedSvg from '@/assets/icons/hddn/PaperClipOutlined.svg';
import PartitionOutlinedSvg from '@/assets/icons/hddn/PartitionOutlined.svg';
import PauseCircleOutlinedSvg from '@/assets/icons/hddn/PauseCircleOutlined.svg';
import PauseOutlinedSvg from '@/assets/icons/hddn/PauseOutlined.svg';
import PayCircleOutlinedSvg from '@/assets/icons/hddn/PayCircleOutlined.svg';
import PercentageOutlinedSvg from '@/assets/icons/hddn/PercentageOutlined.svg';
import PhoneOutlinedSvg from '@/assets/icons/hddn/PhoneOutlined.svg';
import PicCenterOutlinedSvg from '@/assets/icons/hddn/PicCenterOutlined.svg';
import PicLeftOutlinedSvg from '@/assets/icons/hddn/PicLeftOutlined.svg';
import PicRightOutlinedSvg from '@/assets/icons/hddn/PicRightOutlined.svg';
import PictureOutlinedSvg from '@/assets/icons/hddn/PictureOutlined.svg';
import PieChartOutlinedSvg from '@/assets/icons/hddn/PieChartOutlined.svg';
import PlayCircleOutlinedSvg from '@/assets/icons/hddn/PlayCircleOutlined.svg';
import PlaySquareOutlinedSvg from '@/assets/icons/hddn/PlaySquareOutlined.svg';
import PlusCircleOutlinedSvg from '@/assets/icons/hddn/PlusCircleOutlined.svg';
import PlusOutlinedSvg from '@/assets/icons/hddn/PlusOutlined.svg';
import PlusSquareOutlinedSvg from '@/assets/icons/hddn/PlusSquareOutlined.svg';
import PoundCircleOutlinedSvg from '@/assets/icons/hddn/PoundCircleOutlined.svg';
import PoundOutlinedSvg from '@/assets/icons/hddn/PoundOutlined.svg';
import PoweroffOutlinedSvg from '@/assets/icons/hddn/PoweroffOutlined.svg';
import PrinterOutlinedSvg from '@/assets/icons/hddn/PrinterOutlined.svg';
import ProductOutlinedSvg from '@/assets/icons/hddn/ProductOutlined.svg';
import ProfileOutlinedSvg from '@/assets/icons/hddn/ProfileOutlined.svg';
import ProjectOutlinedSvg from '@/assets/icons/hddn/ProjectOutlined.svg';
import PropertySafetyOutlinedSvg from '@/assets/icons/hddn/PropertySafetyOutlined.svg';
import PullRequestOutlinedSvg from '@/assets/icons/hddn/PullRequestOutlined.svg';
import PushpinOutlinedSvg from '@/assets/icons/hddn/PushpinOutlined.svg';
import QrcodeOutlinedSvg from '@/assets/icons/hddn/QrcodeOutlined.svg';
import QuestionCircleOutlinedSvg from '@/assets/icons/hddn/QuestionCircleOutlined.svg';
import QuestionOutlinedSvg from '@/assets/icons/hddn/QuestionOutlined.svg';
import RadarChartOutlinedSvg from '@/assets/icons/hddn/RadarChartOutlined.svg';
import RadiusBottomleftOutlinedSvg from '@/assets/icons/hddn/RadiusBottomleftOutlined.svg';
import RadiusBottomrightOutlinedSvg from '@/assets/icons/hddn/RadiusBottomrightOutlined.svg';
import RadiusSettingOutlinedSvg from '@/assets/icons/hddn/RadiusSettingOutlined.svg';
import RadiusUpleftOutlinedSvg from '@/assets/icons/hddn/RadiusUpleftOutlined.svg';
import RadiusUprightOutlinedSvg from '@/assets/icons/hddn/RadiusUprightOutlined.svg';
import ReadFilledSvg from '@/assets/icons/hddn/ReadFilled.svg';
import ReadOutlinedSvg from '@/assets/icons/hddn/ReadOutlined.svg';
import ReconciliationOutlinedSvg from '@/assets/icons/hddn/ReconciliationOutlined.svg';
import RedEnvelopeOutlinedSvg from '@/assets/icons/hddn/RedEnvelopeOutlined.svg';
import RedoOutlinedSvg from '@/assets/icons/hddn/RedoOutlined.svg';
import ReloadOutlinedSvg from '@/assets/icons/hddn/ReloadOutlined.svg';
import RestOutlinedSvg from '@/assets/icons/hddn/RestOutlined.svg';
import RetweetOutlinedSvg from '@/assets/icons/hddn/RetweetOutlined.svg';
import RightCircleOutlinedSvg from '@/assets/icons/hddn/RightCircleOutlined.svg';
import RightOutlinedSvg from '@/assets/icons/hddn/RightOutlined.svg';
import RightSquareOutlinedSvg from '@/assets/icons/hddn/RightSquareOutlined.svg';
import RiseOutlinedSvg from '@/assets/icons/hddn/RiseOutlined.svg';
import RobotOutlinedSvg from '@/assets/icons/hddn/RobotOutlined.svg';
import RocketOutlinedSvg from '@/assets/icons/hddn/RocketOutlined.svg';
import RollbackOutlinedSvg from '@/assets/icons/hddn/RollbackOutlined.svg';
import RotateLeftOutlinedSvg from '@/assets/icons/hddn/RotateLeftOutlined.svg';
import RotateRightOutlinedSvg from '@/assets/icons/hddn/RotateRightOutlined.svg';
import SafetyCertificateOutlinedSvg from '@/assets/icons/hddn/SafetyCertificateOutlined.svg';
import SafetyOutlinedSvg from '@/assets/icons/hddn/SafetyOutlined.svg';
import SaveOutlinedSvg from '@/assets/icons/hddn/SaveOutlined.svg';
import ScanOutlinedSvg from '@/assets/icons/hddn/ScanOutlined.svg';
import ScheduleOutlinedSvg from '@/assets/icons/hddn/ScheduleOutlined.svg';
import ScissorOutlinedSvg from '@/assets/icons/hddn/ScissorOutlined.svg';
import SearchOutlinedSvg from '@/assets/icons/hddn/SearchOutlined.svg';
import SecurityScanOutlinedSvg from '@/assets/icons/hddn/SecurityScanOutlined.svg';
import SelectOutlinedSvg from '@/assets/icons/hddn/SelectOutlined.svg';
import SendOutlinedSvg from '@/assets/icons/hddn/SendOutlined.svg';
import SettingFilledSvg from '@/assets/icons/hddn/SettingFilled.svg';
import SettingOutlinedSvg from '@/assets/icons/hddn/SettingOutlined.svg';
import ShakeOutlinedSvg from '@/assets/icons/hddn/ShakeOutlined.svg';
import ShareAltOutlinedSvg from '@/assets/icons/hddn/ShareAltOutlined.svg';
import ShiActivityNodeApprovedSvg from '@/assets/icons/hddn/ShiActivityNodeApproved.svg';
import ShiActivityNodeMergedSvg from '@/assets/icons/hddn/ShiActivityNodeMerged.svg';
import ShiActivityNodePipelineFailedSvg from '@/assets/icons/hddn/ShiActivityNodePipelineFailed.svg';
import ShiActivityNodePipelinePassedSvg from '@/assets/icons/hddn/ShiActivityNodePipelinePassed.svg';
import ShiActivityNodeRejectedSvg from '@/assets/icons/hddn/ShiActivityNodeRejected.svg';
import ShiIconArrowLeftSvg from '@/assets/icons/hddn/ShiIconArrowLeft.svg';
import ShiIconArrowRightSvg from '@/assets/icons/hddn/ShiIconArrowRight.svg';
import ShiIconBookSvg from '@/assets/icons/hddn/ShiIconBook.svg';
import ShiIconCircleDotSvg from '@/assets/icons/hddn/ShiIconCircleDot.svg';
import ShiIconCodeSvg from '@/assets/icons/hddn/ShiIconCode.svg';
import ShiIconDiamondSvg from '@/assets/icons/hddn/ShiIconDiamond.svg';
import ShiIconDiamondFillSvg from '@/assets/icons/hddn/ShiIconDiamondFill.svg';
import ShiIconFileSvg from '@/assets/icons/hddn/ShiIconFile.svg';
import ShiIconFileCheck2Svg from '@/assets/icons/hddn/ShiIconFileCheck2.svg';
import ShiIconFileCodeLineSvg from '@/assets/icons/hddn/ShiIconFileCodeLine.svg';
import ShiIconFileInputSvg from '@/assets/icons/hddn/ShiIconFileInput.svg';
import ShiIconFileListSvg from '@/assets/icons/hddn/ShiIconFileList.svg';
import ShiIconGitArchiveSvg from '@/assets/icons/hddn/ShiIconGitArchive.svg';
import ShiIconGitCommitLineSvg from '@/assets/icons/hddn/ShiIconGitCommitLine.svg';
import ShiIconGitRepositorySvg from '@/assets/icons/hddn/ShiIconGitRepository.svg';
import ShiIconHomeSvg from '@/assets/icons/hddn/ShiIconHome.svg';
import ShiIconIssueLineSvg from '@/assets/icons/hddn/ShiIconIssueLine.svg';
import ShiIconKeySvg from '@/assets/icons/hddn/ShiIconKey.svg';
import ShiIconListFilterSvg from '@/assets/icons/hddn/ShiIconListFilter.svg';
import ShiIconMenuSvg from '@/assets/icons/hddn/ShiIconMenu.svg';
import ShiIconMenuTreeSvg from '@/assets/icons/hddn/ShiIconMenuTree.svg';
import ShiIconMergeRequestSvg from '@/assets/icons/hddn/ShiIconMergeRequest.svg';
import ShiIconPanelLeftSvg from '@/assets/icons/hddn/ShiIconPanelLeft.svg';
import ShiIconPeopleSvg from '@/assets/icons/hddn/ShiIconPeople.svg';
import ShiIconPullRequestClosedOutlinedSvg from '@/assets/icons/hddn/ShiIconPullRequestClosedOutlined.svg';
import ShiIconRinoSvg from '@/assets/icons/hddn/ShiIconRino.svg';
import ShiIconRocketSvg from '@/assets/icons/hddn/ShiIconRocket.svg';
import ShiIconSecurityCriticalSvg from '@/assets/icons/hddn/ShiIconSecurityCritical.svg';
import ShiIconSecurityHighSvg from '@/assets/icons/hddn/ShiIconSecurityHigh.svg';
import ShiIconSecurityLowSvg from '@/assets/icons/hddn/ShiIconSecurityLow.svg';
import ShiIconSecurityMediumSvg from '@/assets/icons/hddn/ShiIconSecurityMedium.svg';
import ShiIconSecurityVeryHighSvg from '@/assets/icons/hddn/ShiIconSecurityVeryHigh.svg';
import ShiIconSecurityVeryLowSvg from '@/assets/icons/hddn/ShiIconSecurityVeryLow.svg';
import ShiIconSettingsSvg from '@/assets/icons/hddn/ShiIconSettings.svg';
import ShiIconShieldSvg from '@/assets/icons/hddn/ShiIconShield.svg';
import ShiIconStarFilledSvg from '@/assets/icons/hddn/ShiIconStarFilled.svg';
import ShiIconSettingCircleFilledSvg from '@/assets/icons/hddn/ShiIconSettingCircleFilled.svg';
import ShiIconTechGuySvg from '@/assets/icons/hddn/ShiIconTechGuy.svg';
import ShiIconTestTubeDiagonalSvg from '@/assets/icons/hddn/ShiIconTestTubeDiagonal.svg';
import ShiIconTimerSvg from '@/assets/icons/hddn/ShiIconTimer.svg';
import ShiIconTimer2Svg from '@/assets/icons/hddn/ShiIconTimer2.svg';
import ShiIconUploadSvg from '@/assets/icons/hddn/ShiIconUpload.svg';
import ShiIconUserCheckSvg from '@/assets/icons/hddn/ShiIconUserCheck.svg';
import ShopOutlinedSvg from '@/assets/icons/hddn/ShopOutlined.svg';
import ShoppingCartOutlinedSvg from '@/assets/icons/hddn/ShoppingCartOutlined.svg';
import ShoppingOutlinedSvg from '@/assets/icons/hddn/ShoppingOutlined.svg';
import ShrinkOutlinedSvg from '@/assets/icons/hddn/ShrinkOutlined.svg';
import SignatureOutlinedSvg from '@/assets/icons/hddn/SignatureOutlined.svg';
import SisternodeOutlinedSvg from '@/assets/icons/hddn/SisternodeOutlined.svg';
import SkinOutlinedSvg from '@/assets/icons/hddn/SkinOutlined.svg';
import SlidersOutlinedSvg from '@/assets/icons/hddn/SlidersOutlined.svg';
import SmallDashOutlinedSvg from '@/assets/icons/hddn/SmallDashOutlined.svg';
import SmileOutlinedSvg from '@/assets/icons/hddn/SmileOutlined.svg';
import SnippetsOutlinedSvg from '@/assets/icons/hddn/SnippetsOutlined.svg';
import SolutionOutlinedSvg from '@/assets/icons/hddn/SolutionOutlined.svg';
import SortAscendingOutlinedSvg from '@/assets/icons/hddn/SortAscendingOutlined.svg';
import SortDescendingOutlinedSvg from '@/assets/icons/hddn/SortDescendingOutlined.svg';
import SortNeutralOutlinedSvg from '@/assets/icons/hddn/SortNeutralOutlined.svg';
import SoundOutlinedSvg from '@/assets/icons/hddn/SoundOutlined.svg';
import SplitCellsOutlinedSvg from '@/assets/icons/hddn/SplitCellsOutlined.svg';
import StarFilledSvg from '@/assets/icons/hddn/StarFilled.svg';
import StarOutlinedSvg from '@/assets/icons/hddn/StarOutlined.svg';
import StepBackwardOutlinedSvg from '@/assets/icons/hddn/StepBackwardOutlined.svg';
import StepForwardOutlinedSvg from '@/assets/icons/hddn/StepForwardOutlined.svg';
import StockOutlinedSvg from '@/assets/icons/hddn/StockOutlined.svg';
import StopOutlinedSvg from '@/assets/icons/hddn/StopOutlined.svg';
import StrikethroughOutlinedSvg from '@/assets/icons/hddn/StrikethroughOutlined.svg';
import SubnodeOutlinedSvg from '@/assets/icons/hddn/SubnodeOutlined.svg';
import SunOutlinedSvg from '@/assets/icons/hddn/SunOutlined.svg';
import SwapLeftOutlinedSvg from '@/assets/icons/hddn/SwapLeftOutlined.svg';
import SwapOutlinedSvg from '@/assets/icons/hddn/SwapOutlined.svg';
import SwapRightOutlinedSvg from '@/assets/icons/hddn/SwapRightOutlined.svg';
import SwitcherOutlinedSvg from '@/assets/icons/hddn/SwitcherOutlined.svg';
import SyncOutlinedSvg from '@/assets/icons/hddn/SyncOutlined.svg';
import TableOutlinedSvg from '@/assets/icons/hddn/TableOutlined.svg';
import TabletOutlinedSvg from '@/assets/icons/hddn/TabletOutlined.svg';
import TagOutlinedSvg from '@/assets/icons/hddn/TagOutlined.svg';
import TagsOutlinedSvg from '@/assets/icons/hddn/TagsOutlined.svg';
import TeamOutlinedSvg from '@/assets/icons/hddn/TeamOutlined.svg';
import ThunderboltOutlinedSvg from '@/assets/icons/hddn/ThunderboltOutlined.svg';
import ToolOutlinedSvg from '@/assets/icons/hddn/ToolOutlined.svg';
import ToTopOutlinedSvg from '@/assets/icons/hddn/ToTopOutlined.svg';
import TrademarkCircleOutlinedSvg from '@/assets/icons/hddn/TrademarkCircleOutlined.svg';
import TrademarkOutlinedSvg from '@/assets/icons/hddn/TrademarkOutlined.svg';
import TransactionOutlinedSvg from '@/assets/icons/hddn/TransactionOutlined.svg';
import TranslationOutlinedSvg from '@/assets/icons/hddn/TranslationOutlined.svg';
import TrophyOutlinedSvg from '@/assets/icons/hddn/TrophyOutlined.svg';
import TruckOutlinedSvg from '@/assets/icons/hddn/TruckOutlined.svg';
import UnderlineOutlinedSvg from '@/assets/icons/hddn/UnderlineOutlined.svg';
import UndoOutlinedSvg from '@/assets/icons/hddn/UndoOutlined.svg';
import UngroupOutlinedSvg from '@/assets/icons/hddn/UngroupOutlined.svg';
import UnlockOutlinedSvg from '@/assets/icons/hddn/UnlockOutlined.svg';
import UnorderedListOutlinedSvg from '@/assets/icons/hddn/UnorderedListOutlined.svg';
import UpCircleOutlinedSvg from '@/assets/icons/hddn/UpCircleOutlined.svg';
import UploadOutlinedSvg from '@/assets/icons/hddn/UploadOutlined.svg';
import UpOutlinedSvg from '@/assets/icons/hddn/UpOutlined.svg';
import UpSquareOutlinedSvg from '@/assets/icons/hddn/UpSquareOutlined.svg';
import UsbOutlinedSvg from '@/assets/icons/hddn/UsbOutlined.svg';
import UserAddOutlinedSvg from '@/assets/icons/hddn/UserAddOutlined.svg';
import UserDeleteOutlinedSvg from '@/assets/icons/hddn/UserDeleteOutlined.svg';
import UsergroupAddOutlinedSvg from '@/assets/icons/hddn/UsergroupAddOutlined.svg';
import UsergroupDeleteOutlinedSvg from '@/assets/icons/hddn/UsergroupDeleteOutlined.svg';
import UserOutlinedSvg from '@/assets/icons/hddn/UserOutlined.svg';
import UserSwitchOutlinedSvg from '@/assets/icons/hddn/UserSwitchOutlined.svg';
import VectorSvg from '@/assets/icons/hddn/Vector.svg';
import VerifiedOutlinedSvg from '@/assets/icons/hddn/VerifiedOutlined.svg';
import VerticalAlignBottomOutlinedSvg from '@/assets/icons/hddn/VerticalAlignBottomOutlined.svg';
import VerticalAlignMiddleOutlinedSvg from '@/assets/icons/hddn/VerticalAlignMiddleOutlined.svg';
import VerticalAlignOutOutlinedSvg from '@/assets/icons/hddn/VerticalAlignOutOutlined.svg';
import VerticalAlignTopOutlinedSvg from '@/assets/icons/hddn/VerticalAlignTopOutlined.svg';
import VerticalLeftOutlinedSvg from '@/assets/icons/hddn/VerticalLeftOutlined.svg';
import VerticalRightOutlinedSvg from '@/assets/icons/hddn/VerticalRightOutlined.svg';
import VideoCameraAddOutlinedSvg from '@/assets/icons/hddn/VideoCameraAddOutlined.svg';
import VideoCameraOutlinedSvg from '@/assets/icons/hddn/VideoCameraOutlined.svg';
import WalletOutlinedSvg from '@/assets/icons/hddn/WalletOutlined.svg';
import WarningFilledSvg from '@/assets/icons/hddn/WarningFilled.svg';
import WarningOutlinedSvg from '@/assets/icons/hddn/WarningOutlined.svg';
import WifiOutlinedSvg from '@/assets/icons/hddn/WifiOutlined.svg';
import WomanOutlinedSvg from '@/assets/icons/hddn/WomanOutlined.svg';
import ZoomInOutlinedSvg from '@/assets/icons/hddn/ZoomInOutlined.svg';
import ZoomOutOutlinedSvg from '@/assets/icons/hddn/ZoomOutOutlined.svg';
import IconBase from './IconBase';
import type { AppIconComponent, AppIconName, AppIconProps } from './types';

type SvgIconSource = ComponentType<SVGProps<SVGSVGElement>>;

const wrapSvgIcon = (
  Component: SvgIconSource,
  displayName: AppIconName,
  options?: { defaultSpin?: boolean },
): AppIconComponent => {
  const WrappedIcon = forwardRef<HTMLSpanElement, AppIconProps>(function WrappedIcon(props, ref) {
    return <IconBase ref={ref} component={Component} defaultSpin={options?.defaultSpin} {...props} />;
  });

  WrappedIcon.displayName = displayName;
  return WrappedIcon;
};

export const AccountBookOutlined = wrapSvgIcon(AccountBookOutlinedSvg, 'AccountBookOutlined');
export const AimOutlined = wrapSvgIcon(AimOutlinedSvg, 'AimOutlined');
export const AlertOutlined = wrapSvgIcon(AlertOutlinedSvg, 'AlertOutlined');
export const AlignCenterOutlined = wrapSvgIcon(AlignCenterOutlinedSvg, 'AlignCenterOutlined');
export const AlignLeftOutlined = wrapSvgIcon(AlignLeftOutlinedSvg, 'AlignLeftOutlined');
export const AlignRightOutlined = wrapSvgIcon(AlignRightOutlinedSvg, 'AlignRightOutlined');
export const ApartmentOutlined = wrapSvgIcon(ApartmentOutlinedSvg, 'ApartmentOutlined');
export const ApiOutlined = wrapSvgIcon(ApiOutlinedSvg, 'ApiOutlined');
export const AppstoreAddOutlined = wrapSvgIcon(AppstoreAddOutlinedSvg, 'AppstoreAddOutlined');
export const AppstoreOutlined = wrapSvgIcon(AppstoreOutlinedSvg, 'AppstoreOutlined');
export const ArchiveOutlined = wrapSvgIcon(ArchiveOutlinedSvg, 'ArchiveOutlined');
export const AreaChartOutlined = wrapSvgIcon(AreaChartOutlinedSvg, 'AreaChartOutlined');
export const ArrowDownOutlined = wrapSvgIcon(ArrowDownOutlinedSvg, 'ArrowDownOutlined');
export const ArrowLeftOutlined = wrapSvgIcon(ArrowLeftOutlinedSvg, 'ArrowLeftOutlined');
export const ArrowRightOutlined = wrapSvgIcon(ArrowRightOutlinedSvg, 'ArrowRightOutlined');
export const ArrowUpOutlined = wrapSvgIcon(ArrowUpOutlinedSvg, 'ArrowUpOutlined');
export const AudioMutedOutlined = wrapSvgIcon(AudioMutedOutlinedSvg, 'AudioMutedOutlined');
export const AudioOutlined = wrapSvgIcon(AudioOutlinedSvg, 'AudioOutlined');
export const AuditOutlined = wrapSvgIcon(AuditOutlinedSvg, 'AuditOutlined');
export const BackwardOutlined = wrapSvgIcon(BackwardOutlinedSvg, 'BackwardOutlined');
export const BankOutlined = wrapSvgIcon(BankOutlinedSvg, 'BankOutlined');
export const BarChartOutlined = wrapSvgIcon(BarChartOutlinedSvg, 'BarChartOutlined');
export const BarcodeOutlined = wrapSvgIcon(BarcodeOutlinedSvg, 'BarcodeOutlined');
export const BarsOutlined = wrapSvgIcon(BarsOutlinedSvg, 'BarsOutlined');
export const BellOutlined = wrapSvgIcon(BellOutlinedSvg, 'BellOutlined');
export const BgColorsOutlined = wrapSvgIcon(BgColorsOutlinedSvg, 'BgColorsOutlined');
export const BlockOutlined = wrapSvgIcon(BlockOutlinedSvg, 'BlockOutlined');
export const BoldOutlined = wrapSvgIcon(BoldOutlinedSvg, 'BoldOutlined');
export const BorderBottomOutlined = wrapSvgIcon(BorderBottomOutlinedSvg, 'BorderBottomOutlined');
export const BorderHorizontalOutlined = wrapSvgIcon(BorderHorizontalOutlinedSvg, 'BorderHorizontalOutlined');
export const BorderInnerOutlined = wrapSvgIcon(BorderInnerOutlinedSvg, 'BorderInnerOutlined');
export const BorderLeftOutlined = wrapSvgIcon(BorderLeftOutlinedSvg, 'BorderLeftOutlined');
export const BorderlessTableOutlined = wrapSvgIcon(BorderlessTableOutlinedSvg, 'BorderlessTableOutlined');
export const BorderOuterOutlined = wrapSvgIcon(BorderOuterOutlinedSvg, 'BorderOuterOutlined');
export const BorderOutlined = wrapSvgIcon(BorderOutlinedSvg, 'BorderOutlined');
export const BorderRightOutlined = wrapSvgIcon(BorderRightOutlinedSvg, 'BorderRightOutlined');
export const BorderTopOutlined = wrapSvgIcon(BorderTopOutlinedSvg, 'BorderTopOutlined');
export const BorderVerticleOutlined = wrapSvgIcon(BorderVerticleOutlinedSvg, 'BorderVerticleOutlined');
export const BoxPlotOutlined = wrapSvgIcon(BoxPlotOutlinedSvg, 'BoxPlotOutlined');
export const BranchesOutlined = wrapSvgIcon(BranchesOutlinedSvg, 'BranchesOutlined');
export const BugOutlined = wrapSvgIcon(BugOutlinedSvg, 'BugOutlined');
export const BuildOutlined = wrapSvgIcon(BuildOutlinedSvg, 'BuildOutlined');
export const BulbOutlined = wrapSvgIcon(BulbOutlinedSvg, 'BulbOutlined');
export const CalculatorOutlined = wrapSvgIcon(CalculatorOutlinedSvg, 'CalculatorOutlined');
export const CalendarOutlined = wrapSvgIcon(CalendarOutlinedSvg, 'CalendarOutlined');
export const CameraOutlined = wrapSvgIcon(CameraOutlinedSvg, 'CameraOutlined');
export const CaretDownOutlined = wrapSvgIcon(CaretDownOutlinedSvg, 'CaretDownOutlined');
export const CarOutlined = wrapSvgIcon(CarOutlinedSvg, 'CarOutlined');
export const CarryOutOutlined = wrapSvgIcon(CarryOutOutlinedSvg, 'CarryOutOutlined');
export const CheckCircleFilled = wrapSvgIcon(CheckCircleFilledSvg, 'CheckCircleFilled');
export const CheckCircleOutlined = wrapSvgIcon(CheckCircleOutlinedSvg, 'CheckCircleOutlined');
export const CheckOutlined = wrapSvgIcon(CheckOutlinedSvg, 'CheckOutlined');
export const CheckSquareOutlined = wrapSvgIcon(CheckSquareOutlinedSvg, 'CheckSquareOutlined');
export const CiCircleOutlined = wrapSvgIcon(CiCircleOutlinedSvg, 'CiCircleOutlined');
export const CiOutlined = wrapSvgIcon(CiOutlinedSvg, 'CiOutlined');
export const ClearOutlined = wrapSvgIcon(ClearOutlinedSvg, 'ClearOutlined');
export const ClockCircleOutlined = wrapSvgIcon(ClockCircleOutlinedSvg, 'ClockCircleOutlined');
export const CloseCircleFilled = wrapSvgIcon(CloseCircleFilledSvg, 'CloseCircleFilled');
export const CloseCircleOutlined = wrapSvgIcon(CloseCircleOutlinedSvg, 'CloseCircleOutlined');
export const CloseOutlined = wrapSvgIcon(CloseOutlinedSvg, 'CloseOutlined');
export const CloseSquareOutlined = wrapSvgIcon(CloseSquareOutlinedSvg, 'CloseSquareOutlined');
export const CloudDownloadOutlined = wrapSvgIcon(CloudDownloadOutlinedSvg, 'CloudDownloadOutlined');
export const CloudOutlined = wrapSvgIcon(CloudOutlinedSvg, 'CloudOutlined');
export const CloudServerOutlined = wrapSvgIcon(CloudServerOutlinedSvg, 'CloudServerOutlined');
export const CloudSyncOutlined = wrapSvgIcon(CloudSyncOutlinedSvg, 'CloudSyncOutlined');
export const ClusterOutlined = wrapSvgIcon(ClusterOutlinedSvg, 'ClusterOutlined');
export const CodeOutlined = wrapSvgIcon(CodeOutlinedSvg, 'CodeOutlined');
export const CoffeeOutlined = wrapSvgIcon(CoffeeOutlinedSvg, 'CoffeeOutlined');
export const ColumnHeightOutlined = wrapSvgIcon(ColumnHeightOutlinedSvg, 'ColumnHeightOutlined');
export const ColumnWidthOutlined = wrapSvgIcon(ColumnWidthOutlinedSvg, 'ColumnWidthOutlined');
export const CommentOutlined = wrapSvgIcon(CommentOutlinedSvg, 'CommentOutlined');
export const CompassOutlined = wrapSvgIcon(CompassOutlinedSvg, 'CompassOutlined');
export const CompressOutlined = wrapSvgIcon(CompressOutlinedSvg, 'CompressOutlined');
export const ConsoleSqlOutlined = wrapSvgIcon(ConsoleSqlOutlinedSvg, 'ConsoleSqlOutlined');
export const ContactsOutlined = wrapSvgIcon(ContactsOutlinedSvg, 'ContactsOutlined');
export const ContainerOutlined = wrapSvgIcon(ContainerOutlinedSvg, 'ContainerOutlined');
export const ControlOutlined = wrapSvgIcon(ControlOutlinedSvg, 'ControlOutlined');
export const CopyOutlined = wrapSvgIcon(CopyOutlinedSvg, 'CopyOutlined');
export const CopyrightCircleOutlined = wrapSvgIcon(CopyrightCircleOutlinedSvg, 'CopyrightCircleOutlined');
export const CopyrightOutlined = wrapSvgIcon(CopyrightOutlinedSvg, 'CopyrightOutlined');
export const CreditCardOutlined = wrapSvgIcon(CreditCardOutlinedSvg, 'CreditCardOutlined');
export const CrownOutlined = wrapSvgIcon(CrownOutlinedSvg, 'CrownOutlined');
export const CustomerServiceOutlined = wrapSvgIcon(CustomerServiceOutlinedSvg, 'CustomerServiceOutlined');
export const DashboardOutlined = wrapSvgIcon(DashboardOutlinedSvg, 'DashboardOutlined');
export const DashOutlined = wrapSvgIcon(DashOutlinedSvg, 'DashOutlined');
export const DatabaseOutlined = wrapSvgIcon(DatabaseOutlinedSvg, 'DatabaseOutlined');
export const DeleteColumnOutlined = wrapSvgIcon(DeleteColumnOutlinedSvg, 'DeleteColumnOutlined');
export const DeleteOutlined = wrapSvgIcon(DeleteOutlinedSvg, 'DeleteOutlined');
export const DeleteRowOutlined = wrapSvgIcon(DeleteRowOutlinedSvg, 'DeleteRowOutlined');
export const DeliveredProcedureOutlined = wrapSvgIcon(DeliveredProcedureOutlinedSvg, 'DeliveredProcedureOutlined');
export const DeploymentUnitOutlined = wrapSvgIcon(DeploymentUnitOutlinedSvg, 'DeploymentUnitOutlined');
export const DesktopOutlined = wrapSvgIcon(DesktopOutlinedSvg, 'DesktopOutlined');
export const DiffOutlined = wrapSvgIcon(DiffOutlinedSvg, 'DiffOutlined');
export const DisconnectOutlined = wrapSvgIcon(DisconnectOutlinedSvg, 'DisconnectOutlined');
export const DislikeOutlined = wrapSvgIcon(DislikeOutlinedSvg, 'DislikeOutlined');
export const DollarCircleOutlined = wrapSvgIcon(DollarCircleOutlinedSvg, 'DollarCircleOutlined');
export const DollarOutlined = wrapSvgIcon(DollarOutlinedSvg, 'DollarOutlined');
export const DotChartOutlined = wrapSvgIcon(DotChartOutlinedSvg, 'DotChartOutlined');
export const DoubleLeftOutlined = wrapSvgIcon(DoubleLeftOutlinedSvg, 'DoubleLeftOutlined');
export const DoubleRightOutlined = wrapSvgIcon(DoubleRightOutlinedSvg, 'DoubleRightOutlined');
export const DownCircleOutlined = wrapSvgIcon(DownCircleOutlinedSvg, 'DownCircleOutlined');
export const DownloadOutlined = wrapSvgIcon(DownloadOutlinedSvg, 'DownloadOutlined');
export const DownOutlined = wrapSvgIcon(DownOutlinedSvg, 'DownOutlined');
export const DownSquareOutlined = wrapSvgIcon(DownSquareOutlinedSvg, 'DownSquareOutlined');
export const DragOutlined = wrapSvgIcon(DragOutlinedSvg, 'DragOutlined');
export const EditOutlined = wrapSvgIcon(EditOutlinedSvg, 'EditOutlined');
export const EllipsisOutlined = wrapSvgIcon(EllipsisOutlinedSvg, 'EllipsisOutlined');
export const EnterOutlined = wrapSvgIcon(EnterOutlinedSvg, 'EnterOutlined');
export const EnvironmentOutlined = wrapSvgIcon(EnvironmentOutlinedSvg, 'EnvironmentOutlined');
export const EuroCircleOutlined = wrapSvgIcon(EuroCircleOutlinedSvg, 'EuroCircleOutlined');
export const EuroOutlined = wrapSvgIcon(EuroOutlinedSvg, 'EuroOutlined');
export const ExceptionOutlined = wrapSvgIcon(ExceptionOutlinedSvg, 'ExceptionOutlined');
export const ExclamationCircleOutlined = wrapSvgIcon(ExclamationCircleOutlinedSvg, 'ExclamationCircleOutlined');
export const ExclamationOutlined = wrapSvgIcon(ExclamationOutlinedSvg, 'ExclamationOutlined');
export const ExpandAltOutlined = wrapSvgIcon(ExpandAltOutlinedSvg, 'ExpandAltOutlined');
export const ExpandOutlined = wrapSvgIcon(ExpandOutlinedSvg, 'ExpandOutlined');
export const ExperimentOutlined = wrapSvgIcon(ExperimentOutlinedSvg, 'ExperimentOutlined');
export const ExportOutlined = wrapSvgIcon(ExportOutlinedSvg, 'ExportOutlined');
export const EyeInvisibleOutlined = wrapSvgIcon(EyeInvisibleOutlinedSvg, 'EyeInvisibleOutlined');
export const EyeOutlined = wrapSvgIcon(EyeOutlinedSvg, 'EyeOutlined');
export const FallOutlined = wrapSvgIcon(FallOutlinedSvg, 'FallOutlined');
export const FastBackwardOutlined = wrapSvgIcon(FastBackwardOutlinedSvg, 'FastBackwardOutlined');
export const FastForwardOutlined = wrapSvgIcon(FastForwardOutlinedSvg, 'FastForwardOutlined');
export const FieldBinaryOutlined = wrapSvgIcon(FieldBinaryOutlinedSvg, 'FieldBinaryOutlined');
export const FieldNumberOutlined = wrapSvgIcon(FieldNumberOutlinedSvg, 'FieldNumberOutlined');
export const FieldStringOutlined = wrapSvgIcon(FieldStringOutlinedSvg, 'FieldStringOutlined');
export const FieldTimeOutlined = wrapSvgIcon(FieldTimeOutlinedSvg, 'FieldTimeOutlined');
export const FileAddOutlined = wrapSvgIcon(FileAddOutlinedSvg, 'FileAddOutlined');
export const FileDoneOutlined = wrapSvgIcon(FileDoneOutlinedSvg, 'FileDoneOutlined');
export const FileExcelOutlined = wrapSvgIcon(FileExcelOutlinedSvg, 'FileExcelOutlined');
export const FileExclamationOutlined = wrapSvgIcon(FileExclamationOutlinedSvg, 'FileExclamationOutlined');
export const FileGifOutlined = wrapSvgIcon(FileGifOutlinedSvg, 'FileGifOutlined');
export const FileImageOutlined = wrapSvgIcon(FileImageOutlinedSvg, 'FileImageOutlined');
export const FileJpgOutlined = wrapSvgIcon(FileJpgOutlinedSvg, 'FileJpgOutlined');
export const FileMarkdownOutlined = wrapSvgIcon(FileMarkdownOutlinedSvg, 'FileMarkdownOutlined');
export const FileOutlined = wrapSvgIcon(FileOutlinedSvg, 'FileOutlined');
export const FilePdfOutlined = wrapSvgIcon(FilePdfOutlinedSvg, 'FilePdfOutlined');
export const FilePptOutlined = wrapSvgIcon(FilePptOutlinedSvg, 'FilePptOutlined');
export const FileProtectOutlined = wrapSvgIcon(FileProtectOutlinedSvg, 'FileProtectOutlined');
export const FileSearchOutlined = wrapSvgIcon(FileSearchOutlinedSvg, 'FileSearchOutlined');
export const FileSyncOutlined = wrapSvgIcon(FileSyncOutlinedSvg, 'FileSyncOutlined');
export const FileTextOutlined = wrapSvgIcon(FileTextOutlinedSvg, 'FileTextOutlined');
export const FileUnknownOutlined = wrapSvgIcon(FileUnknownOutlinedSvg, 'FileUnknownOutlined');
export const FileWordOutlined = wrapSvgIcon(FileWordOutlinedSvg, 'FileWordOutlined');
export const FileZipOutlined = wrapSvgIcon(FileZipOutlinedSvg, 'FileZipOutlined');
export const FilterFilled = wrapSvgIcon(FilterFilledSvg, 'FilterFilled');
export const FilterOutlined = wrapSvgIcon(FilterOutlinedSvg, 'FilterOutlined');
export const FireOutlined = wrapSvgIcon(FireOutlinedSvg, 'FireOutlined');
export const FlagOutlined = wrapSvgIcon(FlagOutlinedSvg, 'FlagOutlined');
export const FolderAddOutlined = wrapSvgIcon(FolderAddOutlinedSvg, 'FolderAddOutlined');
export const FolderOpenOutlined = wrapSvgIcon(FolderOpenOutlinedSvg, 'FolderOpenOutlined');
export const FolderOutlined = wrapSvgIcon(FolderOutlinedSvg, 'FolderOutlined');
export const FolderViewOutlined = wrapSvgIcon(FolderViewOutlinedSvg, 'FolderViewOutlined');
export const FontColorsOutlined = wrapSvgIcon(FontColorsOutlinedSvg, 'FontColorsOutlined');
export const FontSizeOutlined = wrapSvgIcon(FontSizeOutlinedSvg, 'FontSizeOutlined');
export const ForkOutlined = wrapSvgIcon(ForkOutlinedSvg, 'ForkOutlined');
export const FormatPainterOutlined = wrapSvgIcon(FormatPainterOutlinedSvg, 'FormatPainterOutlined');
export const FormOutlined = wrapSvgIcon(FormOutlinedSvg, 'FormOutlined');
export const ForwardOutlined = wrapSvgIcon(ForwardOutlinedSvg, 'ForwardOutlined');
export const FrownOutlined = wrapSvgIcon(FrownOutlinedSvg, 'FrownOutlined');
export const FullscreenExitOutlined = wrapSvgIcon(FullscreenExitOutlinedSvg, 'FullscreenExitOutlined');
export const FullscreenOutlined = wrapSvgIcon(FullscreenOutlinedSvg, 'FullscreenOutlined');
export const FunctionOutlined = wrapSvgIcon(FunctionOutlinedSvg, 'FunctionOutlined');
export const FundOutlined = wrapSvgIcon(FundOutlinedSvg, 'FundOutlined');
export const FundProjectionScreenOutlined = wrapSvgIcon(FundProjectionScreenOutlinedSvg, 'FundProjectionScreenOutlined');
export const FundViewOutlined = wrapSvgIcon(FundViewOutlinedSvg, 'FundViewOutlined');
export const FunnelPlotOutlined = wrapSvgIcon(FunnelPlotOutlinedSvg, 'FunnelPlotOutlined');
export const GatewayOutlined = wrapSvgIcon(GatewayOutlinedSvg, 'GatewayOutlined');
export const GifOutlined = wrapSvgIcon(GifOutlinedSvg, 'GifOutlined');
export const GiftOutlined = wrapSvgIcon(GiftOutlinedSvg, 'GiftOutlined');
export const GlobalOutlined = wrapSvgIcon(GlobalOutlinedSvg, 'GlobalOutlined');
export const GoBackOutlined = wrapSvgIcon(GoBackOutlinedSvg, 'GoBackOutlined');
export const GoForwardOutlined = wrapSvgIcon(GoForwardOutlinedSvg, 'GoForwardOutlined');
export const GoldOutlined = wrapSvgIcon(GoldOutlinedSvg, 'GoldOutlined');
export const GroupOutlined = wrapSvgIcon(GroupOutlinedSvg, 'GroupOutlined');
export const HddOutlined = wrapSvgIcon(HddOutlinedSvg, 'HddOutlined');
export const HeartOutlined = wrapSvgIcon(HeartOutlinedSvg, 'HeartOutlined');
export const HeatMapOutlined = wrapSvgIcon(HeatMapOutlinedSvg, 'HeatMapOutlined');
export const HighlightOutlined = wrapSvgIcon(HighlightOutlinedSvg, 'HighlightOutlined');
export const HistoryOutlined = wrapSvgIcon(HistoryOutlinedSvg, 'HistoryOutlined');
export const HolderOutlined = wrapSvgIcon(HolderOutlinedSvg, 'HolderOutlined');
export const HourglassOutlined = wrapSvgIcon(HourglassOutlinedSvg, 'HourglassOutlined');
export const IdcardOutlined = wrapSvgIcon(IdcardOutlinedSvg, 'IdcardOutlined');
export const ImportOutlined = wrapSvgIcon(ImportOutlinedSvg, 'ImportOutlined');
export const InboxOutlined = wrapSvgIcon(InboxOutlinedSvg, 'InboxOutlined');
export const InfoCircleFilled = wrapSvgIcon(InfoCircleFilledSvg, 'InfoCircleFilled');
export const InfoCircleOutlined = wrapSvgIcon(InfoCircleOutlinedSvg, 'InfoCircleOutlined');
export const InfoOutlined = wrapSvgIcon(InfoOutlinedSvg, 'InfoOutlined');
export const InsertRowAboveOutlined = wrapSvgIcon(InsertRowAboveOutlinedSvg, 'InsertRowAboveOutlined');
export const InsertRowBelowOutlined = wrapSvgIcon(InsertRowBelowOutlinedSvg, 'InsertRowBelowOutlined');
export const InsertRowLeftOutlined = wrapSvgIcon(InsertRowLeftOutlinedSvg, 'InsertRowLeftOutlined');
export const InsertRowRightOutlined = wrapSvgIcon(InsertRowRightOutlinedSvg, 'InsertRowRightOutlined');
export const InsuranceOutlined = wrapSvgIcon(InsuranceOutlinedSvg, 'InsuranceOutlined');
export const InteractionOutlined = wrapSvgIcon(InteractionOutlinedSvg, 'InteractionOutlined');
export const IssuesCloseOutlined = wrapSvgIcon(IssuesCloseOutlinedSvg, 'IssuesCloseOutlined');
export const ItalicOutlined = wrapSvgIcon(ItalicOutlinedSvg, 'ItalicOutlined');
export const KeyOutlined = wrapSvgIcon(KeyOutlinedSvg, 'KeyOutlined');
export const LaptopOutlined = wrapSvgIcon(LaptopOutlinedSvg, 'LaptopOutlined');
export const LeftCircleOutlined = wrapSvgIcon(LeftCircleOutlinedSvg, 'LeftCircleOutlined');
export const LeftOutlined = wrapSvgIcon(LeftOutlinedSvg, 'LeftOutlined');
export const LeftSquareOutlined = wrapSvgIcon(LeftSquareOutlinedSvg, 'LeftSquareOutlined');
export const LikeOutlined = wrapSvgIcon(LikeOutlinedSvg, 'LikeOutlined');
export const LineChartOutlined = wrapSvgIcon(LineChartOutlinedSvg, 'LineChartOutlined');
export const LineHeightOutlined = wrapSvgIcon(LineHeightOutlinedSvg, 'LineHeightOutlined');
export const LineOutlined = wrapSvgIcon(LineOutlinedSvg, 'LineOutlined');
export const LinkOutlined = wrapSvgIcon(LinkOutlinedSvg, 'LinkOutlined');
export const Loading3QuartersOutlined = wrapSvgIcon(Loading3QuartersOutlinedSvg, 'Loading3QuartersOutlined');
export const LoadingOutlined = wrapSvgIcon(LoadingOutlinedSvg, 'LoadingOutlined', { defaultSpin: true });
export const LockOutlined = wrapSvgIcon(LockOutlinedSvg, 'LockOutlined');
export const LoginOutlined = wrapSvgIcon(LoginOutlinedSvg, 'LoginOutlined');
export const LogoutOutlined = wrapSvgIcon(LogoutOutlinedSvg, 'LogoutOutlined');
export const MacCommandOutlined = wrapSvgIcon(MacCommandOutlinedSvg, 'MacCommandOutlined');
export const MailOutlined = wrapSvgIcon(MailOutlinedSvg, 'MailOutlined');
export const ManOutlined = wrapSvgIcon(ManOutlinedSvg, 'ManOutlined');
export const MedicineBoxOutlined = wrapSvgIcon(MedicineBoxOutlinedSvg, 'MedicineBoxOutlined');
export const MehOutlined = wrapSvgIcon(MehOutlinedSvg, 'MehOutlined');
export const MenuFoldOutlined = wrapSvgIcon(MenuFoldOutlinedSvg, 'MenuFoldOutlined');
export const MenuOutlined = wrapSvgIcon(MenuOutlinedSvg, 'MenuOutlined');
export const MenuUnfoldOutlined = wrapSvgIcon(MenuUnfoldOutlinedSvg, 'MenuUnfoldOutlined');
export const MergeCellsOutlined = wrapSvgIcon(MergeCellsOutlinedSvg, 'MergeCellsOutlined');
export const MergeOutlined = wrapSvgIcon(MergeOutlinedSvg, 'MergeOutlined');
export const MessageOutlined = wrapSvgIcon(MessageOutlinedSvg, 'MessageOutlined');
export const MinusCircleOutlined = wrapSvgIcon(MinusCircleOutlinedSvg, 'MinusCircleOutlined');
export const MinusOutlined = wrapSvgIcon(MinusOutlinedSvg, 'MinusOutlined');
export const MinusSquareOutlined = wrapSvgIcon(MinusSquareOutlinedSvg, 'MinusSquareOutlined');
export const MobileOutlined = wrapSvgIcon(MobileOutlinedSvg, 'MobileOutlined');
export const MoneyCollectOutlined = wrapSvgIcon(MoneyCollectOutlinedSvg, 'MoneyCollectOutlined');
export const MonitorOutlined = wrapSvgIcon(MonitorOutlinedSvg, 'MonitorOutlined');
export const MoonOutlined = wrapSvgIcon(MoonOutlinedSvg, 'MoonOutlined');
export const MoreOutlined = wrapSvgIcon(MoreOutlinedSvg, 'MoreOutlined');
export const NodeCollapseOutlined = wrapSvgIcon(NodeCollapseOutlinedSvg, 'NodeCollapseOutlined');
export const NodeExpandOutlined = wrapSvgIcon(NodeExpandOutlinedSvg, 'NodeExpandOutlined');
export const NodeIndexOutlined = wrapSvgIcon(NodeIndexOutlinedSvg, 'NodeIndexOutlined');
export const NotificationOutlined = wrapSvgIcon(NotificationOutlinedSvg, 'NotificationOutlined');
export const NumberOutlined = wrapSvgIcon(NumberOutlinedSvg, 'NumberOutlined');
export const OneToOneOutlined = wrapSvgIcon(OneToOneOutlinedSvg, 'OneToOneOutlined');
export const OrderedListOutlined = wrapSvgIcon(OrderedListOutlinedSvg, 'OrderedListOutlined');
export const PaperClipOutlined = wrapSvgIcon(PaperClipOutlinedSvg, 'PaperClipOutlined');
export const PartitionOutlined = wrapSvgIcon(PartitionOutlinedSvg, 'PartitionOutlined');
export const PauseCircleOutlined = wrapSvgIcon(PauseCircleOutlinedSvg, 'PauseCircleOutlined');
export const PauseOutlined = wrapSvgIcon(PauseOutlinedSvg, 'PauseOutlined');
export const PayCircleOutlined = wrapSvgIcon(PayCircleOutlinedSvg, 'PayCircleOutlined');
export const PercentageOutlined = wrapSvgIcon(PercentageOutlinedSvg, 'PercentageOutlined');
export const PhoneOutlined = wrapSvgIcon(PhoneOutlinedSvg, 'PhoneOutlined');
export const PicCenterOutlined = wrapSvgIcon(PicCenterOutlinedSvg, 'PicCenterOutlined');
export const PicLeftOutlined = wrapSvgIcon(PicLeftOutlinedSvg, 'PicLeftOutlined');
export const PicRightOutlined = wrapSvgIcon(PicRightOutlinedSvg, 'PicRightOutlined');
export const PictureOutlined = wrapSvgIcon(PictureOutlinedSvg, 'PictureOutlined');
export const PieChartOutlined = wrapSvgIcon(PieChartOutlinedSvg, 'PieChartOutlined');
export const PlayCircleOutlined = wrapSvgIcon(PlayCircleOutlinedSvg, 'PlayCircleOutlined');
export const PlaySquareOutlined = wrapSvgIcon(PlaySquareOutlinedSvg, 'PlaySquareOutlined');
export const PlusCircleOutlined = wrapSvgIcon(PlusCircleOutlinedSvg, 'PlusCircleOutlined');
export const PlusOutlined = wrapSvgIcon(PlusOutlinedSvg, 'PlusOutlined');
export const PlusSquareOutlined = wrapSvgIcon(PlusSquareOutlinedSvg, 'PlusSquareOutlined');
export const PoundCircleOutlined = wrapSvgIcon(PoundCircleOutlinedSvg, 'PoundCircleOutlined');
export const PoundOutlined = wrapSvgIcon(PoundOutlinedSvg, 'PoundOutlined');
export const PoweroffOutlined = wrapSvgIcon(PoweroffOutlinedSvg, 'PoweroffOutlined');
export const PrinterOutlined = wrapSvgIcon(PrinterOutlinedSvg, 'PrinterOutlined');
export const ProductOutlined = wrapSvgIcon(ProductOutlinedSvg, 'ProductOutlined');
export const ProfileOutlined = wrapSvgIcon(ProfileOutlinedSvg, 'ProfileOutlined');
export const ProjectOutlined = wrapSvgIcon(ProjectOutlinedSvg, 'ProjectOutlined');
export const PropertySafetyOutlined = wrapSvgIcon(PropertySafetyOutlinedSvg, 'PropertySafetyOutlined');
export const PullRequestOutlined = wrapSvgIcon(PullRequestOutlinedSvg, 'PullRequestOutlined');
export const PushpinOutlined = wrapSvgIcon(PushpinOutlinedSvg, 'PushpinOutlined');
export const QrcodeOutlined = wrapSvgIcon(QrcodeOutlinedSvg, 'QrcodeOutlined');
export const QuestionCircleOutlined = wrapSvgIcon(QuestionCircleOutlinedSvg, 'QuestionCircleOutlined');
export const QuestionOutlined = wrapSvgIcon(QuestionOutlinedSvg, 'QuestionOutlined');
export const RadarChartOutlined = wrapSvgIcon(RadarChartOutlinedSvg, 'RadarChartOutlined');
export const RadiusBottomleftOutlined = wrapSvgIcon(RadiusBottomleftOutlinedSvg, 'RadiusBottomleftOutlined');
export const RadiusBottomrightOutlined = wrapSvgIcon(RadiusBottomrightOutlinedSvg, 'RadiusBottomrightOutlined');
export const RadiusSettingOutlined = wrapSvgIcon(RadiusSettingOutlinedSvg, 'RadiusSettingOutlined');
export const RadiusUpleftOutlined = wrapSvgIcon(RadiusUpleftOutlinedSvg, 'RadiusUpleftOutlined');
export const RadiusUprightOutlined = wrapSvgIcon(RadiusUprightOutlinedSvg, 'RadiusUprightOutlined');
export const ReadFilled = wrapSvgIcon(ReadFilledSvg, 'ReadFilled');
export const ReadOutlined = wrapSvgIcon(ReadOutlinedSvg, 'ReadOutlined');
export const ReconciliationOutlined = wrapSvgIcon(ReconciliationOutlinedSvg, 'ReconciliationOutlined');
export const RedEnvelopeOutlined = wrapSvgIcon(RedEnvelopeOutlinedSvg, 'RedEnvelopeOutlined');
export const RedoOutlined = wrapSvgIcon(RedoOutlinedSvg, 'RedoOutlined');
export const ReloadOutlined = wrapSvgIcon(ReloadOutlinedSvg, 'ReloadOutlined');
export const RestOutlined = wrapSvgIcon(RestOutlinedSvg, 'RestOutlined');
export const RetweetOutlined = wrapSvgIcon(RetweetOutlinedSvg, 'RetweetOutlined');
export const RightCircleOutlined = wrapSvgIcon(RightCircleOutlinedSvg, 'RightCircleOutlined');
export const RightOutlined = wrapSvgIcon(RightOutlinedSvg, 'RightOutlined');
export const RightSquareOutlined = wrapSvgIcon(RightSquareOutlinedSvg, 'RightSquareOutlined');
export const RiseOutlined = wrapSvgIcon(RiseOutlinedSvg, 'RiseOutlined');
export const RobotOutlined = wrapSvgIcon(RobotOutlinedSvg, 'RobotOutlined');
export const RocketOutlined = wrapSvgIcon(RocketOutlinedSvg, 'RocketOutlined');
export const RollbackOutlined = wrapSvgIcon(RollbackOutlinedSvg, 'RollbackOutlined');
export const RotateLeftOutlined = wrapSvgIcon(RotateLeftOutlinedSvg, 'RotateLeftOutlined');
export const RotateRightOutlined = wrapSvgIcon(RotateRightOutlinedSvg, 'RotateRightOutlined');
export const SafetyCertificateOutlined = wrapSvgIcon(SafetyCertificateOutlinedSvg, 'SafetyCertificateOutlined');
export const SafetyOutlined = wrapSvgIcon(SafetyOutlinedSvg, 'SafetyOutlined');
export const SaveOutlined = wrapSvgIcon(SaveOutlinedSvg, 'SaveOutlined');
export const ScanOutlined = wrapSvgIcon(ScanOutlinedSvg, 'ScanOutlined');
export const ScheduleOutlined = wrapSvgIcon(ScheduleOutlinedSvg, 'ScheduleOutlined');
export const ScissorOutlined = wrapSvgIcon(ScissorOutlinedSvg, 'ScissorOutlined');
export const SearchOutlined = wrapSvgIcon(SearchOutlinedSvg, 'SearchOutlined');
export const SecurityScanOutlined = wrapSvgIcon(SecurityScanOutlinedSvg, 'SecurityScanOutlined');
export const SelectOutlined = wrapSvgIcon(SelectOutlinedSvg, 'SelectOutlined');
export const SendOutlined = wrapSvgIcon(SendOutlinedSvg, 'SendOutlined');
export const SettingFilled = wrapSvgIcon(SettingFilledSvg, 'SettingFilled');
export const SettingOutlined = wrapSvgIcon(SettingOutlinedSvg, 'SettingOutlined');
export const ShakeOutlined = wrapSvgIcon(ShakeOutlinedSvg, 'ShakeOutlined');
export const ShareAltOutlined = wrapSvgIcon(ShareAltOutlinedSvg, 'ShareAltOutlined');
export const ShiActivityNodeApproved = wrapSvgIcon(ShiActivityNodeApprovedSvg, 'ShiActivityNodeApproved');
export const ShiActivityNodeMerged = wrapSvgIcon(ShiActivityNodeMergedSvg, 'ShiActivityNodeMerged');
export const ShiActivityNodePipelineFailed = wrapSvgIcon(ShiActivityNodePipelineFailedSvg, 'ShiActivityNodePipelineFailed');
export const ShiActivityNodePipelinePassed = wrapSvgIcon(ShiActivityNodePipelinePassedSvg, 'ShiActivityNodePipelinePassed');
export const ShiActivityNodeRejected = wrapSvgIcon(ShiActivityNodeRejectedSvg, 'ShiActivityNodeRejected');
export const ShiIconArrowLeft = wrapSvgIcon(ShiIconArrowLeftSvg, 'ShiIconArrowLeft');
export const ShiIconArrowRight = wrapSvgIcon(ShiIconArrowRightSvg, 'ShiIconArrowRight');
export const ShiIconBook = wrapSvgIcon(ShiIconBookSvg, 'ShiIconBook');
export const ShiIconCircleDot = wrapSvgIcon(ShiIconCircleDotSvg, 'ShiIconCircleDot');
export const ShiIconCode = wrapSvgIcon(ShiIconCodeSvg, 'ShiIconCode');
export const ShiIconDiamond = wrapSvgIcon(ShiIconDiamondSvg, 'ShiIconDiamond');
export const ShiIconDiamondFill = wrapSvgIcon(ShiIconDiamondFillSvg, 'ShiIconDiamondFill');
export const ShiIconFile = wrapSvgIcon(ShiIconFileSvg, 'ShiIconFile');
export const ShiIconFileCheck2 = wrapSvgIcon(ShiIconFileCheck2Svg, 'ShiIconFileCheck2');
export const ShiIconFileCodeLine = wrapSvgIcon(ShiIconFileCodeLineSvg, 'ShiIconFileCodeLine');
export const ShiIconFileInput = wrapSvgIcon(ShiIconFileInputSvg, 'ShiIconFileInput');
export const ShiIconFileList = wrapSvgIcon(ShiIconFileListSvg, 'ShiIconFileList');
export const ShiIconGitArchive = wrapSvgIcon(ShiIconGitArchiveSvg, 'ShiIconGitArchive');
export const ShiIconGitCommitLine = wrapSvgIcon(ShiIconGitCommitLineSvg, 'ShiIconGitCommitLine');
export const ShiIconGitRepository = wrapSvgIcon(ShiIconGitRepositorySvg, 'ShiIconGitRepository');
export const ShiIconHome = wrapSvgIcon(ShiIconHomeSvg, 'ShiIconHome');
export const ShiIconIssueLine = wrapSvgIcon(ShiIconIssueLineSvg, 'ShiIconIssueLine');
export const ShiIconKey = wrapSvgIcon(ShiIconKeySvg, 'ShiIconKey');
export const ShiIconListFilter = wrapSvgIcon(ShiIconListFilterSvg, 'ShiIconListFilter');
export const ShiIconMenu = wrapSvgIcon(ShiIconMenuSvg, 'ShiIconMenu');
export const ShiIconMenuTree = wrapSvgIcon(ShiIconMenuTreeSvg, 'ShiIconMenuTree');
export const ShiIconMergeRequest = wrapSvgIcon(ShiIconMergeRequestSvg, 'ShiIconMergeRequest');
export const ShiIconPanelLeft = wrapSvgIcon(ShiIconPanelLeftSvg, 'ShiIconPanelLeft');
export const ShiIconPeople = wrapSvgIcon(ShiIconPeopleSvg, 'ShiIconPeople');
export const ShiIconPullRequestClosedOutlined = wrapSvgIcon(ShiIconPullRequestClosedOutlinedSvg, 'ShiIconPullRequestClosedOutlined');
export const ShiIconRino = wrapSvgIcon(ShiIconRinoSvg, 'ShiIconRino');
export const ShiIconRocket = wrapSvgIcon(ShiIconRocketSvg, 'ShiIconRocket');
export const ShiIconSecurityCritical = wrapSvgIcon(ShiIconSecurityCriticalSvg, 'ShiIconSecurityCritical');
export const ShiIconSecurityHigh = wrapSvgIcon(ShiIconSecurityHighSvg, 'ShiIconSecurityHigh');
export const ShiIconSecurityLow = wrapSvgIcon(ShiIconSecurityLowSvg, 'ShiIconSecurityLow');
export const ShiIconSecurityMedium = wrapSvgIcon(ShiIconSecurityMediumSvg, 'ShiIconSecurityMedium');
export const ShiIconSecurityVeryHigh = wrapSvgIcon(ShiIconSecurityVeryHighSvg, 'ShiIconSecurityVeryHigh');
export const ShiIconSecurityVeryLow = wrapSvgIcon(ShiIconSecurityVeryLowSvg, 'ShiIconSecurityVeryLow');
export const ShiIconSettings = wrapSvgIcon(ShiIconSettingsSvg, 'ShiIconSettings');
export const ShiIconShield = wrapSvgIcon(ShiIconShieldSvg, 'ShiIconShield');
export const ShiIconStarFilled = wrapSvgIcon(ShiIconStarFilledSvg, 'ShiIconStarFilled');
export const ShiIconSettingCircleFilled = wrapSvgIcon(ShiIconSettingCircleFilledSvg, 'ShiIconSettingCircleFilled');
export const ShiIconTechGuy = wrapSvgIcon(ShiIconTechGuySvg, 'ShiIconTechGuy');
export const ShiIconTestTubeDiagonal = wrapSvgIcon(ShiIconTestTubeDiagonalSvg, 'ShiIconTestTubeDiagonal');
export const ShiIconTimer = wrapSvgIcon(ShiIconTimerSvg, 'ShiIconTimer');
export const ShiIconTimer2 = wrapSvgIcon(ShiIconTimer2Svg, 'ShiIconTimer2');
export const ShiIconUpload = wrapSvgIcon(ShiIconUploadSvg, 'ShiIconUpload');
export const ShiIconUserCheck = wrapSvgIcon(ShiIconUserCheckSvg, 'ShiIconUserCheck');
export const ShopOutlined = wrapSvgIcon(ShopOutlinedSvg, 'ShopOutlined');
export const ShoppingCartOutlined = wrapSvgIcon(ShoppingCartOutlinedSvg, 'ShoppingCartOutlined');
export const ShoppingOutlined = wrapSvgIcon(ShoppingOutlinedSvg, 'ShoppingOutlined');
export const ShrinkOutlined = wrapSvgIcon(ShrinkOutlinedSvg, 'ShrinkOutlined');
export const SignatureOutlined = wrapSvgIcon(SignatureOutlinedSvg, 'SignatureOutlined');
export const SisternodeOutlined = wrapSvgIcon(SisternodeOutlinedSvg, 'SisternodeOutlined');
export const SkinOutlined = wrapSvgIcon(SkinOutlinedSvg, 'SkinOutlined');
export const SlidersOutlined = wrapSvgIcon(SlidersOutlinedSvg, 'SlidersOutlined');
export const SmallDashOutlined = wrapSvgIcon(SmallDashOutlinedSvg, 'SmallDashOutlined');
export const SmileOutlined = wrapSvgIcon(SmileOutlinedSvg, 'SmileOutlined');
export const SnippetsOutlined = wrapSvgIcon(SnippetsOutlinedSvg, 'SnippetsOutlined');
export const SolutionOutlined = wrapSvgIcon(SolutionOutlinedSvg, 'SolutionOutlined');
export const SortAscendingOutlined = wrapSvgIcon(SortAscendingOutlinedSvg, 'SortAscendingOutlined');
export const SortDescendingOutlined = wrapSvgIcon(SortDescendingOutlinedSvg, 'SortDescendingOutlined');
export const SortNeutralOutlined = wrapSvgIcon(SortNeutralOutlinedSvg, 'SortNeutralOutlined');
export const SoundOutlined = wrapSvgIcon(SoundOutlinedSvg, 'SoundOutlined');
export const SplitCellsOutlined = wrapSvgIcon(SplitCellsOutlinedSvg, 'SplitCellsOutlined');
export const StarFilled = wrapSvgIcon(StarFilledSvg, 'StarFilled');
export const StarOutlined = wrapSvgIcon(StarOutlinedSvg, 'StarOutlined');
export const StepBackwardOutlined = wrapSvgIcon(StepBackwardOutlinedSvg, 'StepBackwardOutlined');
export const StepForwardOutlined = wrapSvgIcon(StepForwardOutlinedSvg, 'StepForwardOutlined');
export const StockOutlined = wrapSvgIcon(StockOutlinedSvg, 'StockOutlined');
export const StopOutlined = wrapSvgIcon(StopOutlinedSvg, 'StopOutlined');
export const StrikethroughOutlined = wrapSvgIcon(StrikethroughOutlinedSvg, 'StrikethroughOutlined');
export const SubnodeOutlined = wrapSvgIcon(SubnodeOutlinedSvg, 'SubnodeOutlined');
export const SunOutlined = wrapSvgIcon(SunOutlinedSvg, 'SunOutlined');
export const SwapLeftOutlined = wrapSvgIcon(SwapLeftOutlinedSvg, 'SwapLeftOutlined');
export const SwapOutlined = wrapSvgIcon(SwapOutlinedSvg, 'SwapOutlined');
export const SwapRightOutlined = wrapSvgIcon(SwapRightOutlinedSvg, 'SwapRightOutlined');
export const SwitcherOutlined = wrapSvgIcon(SwitcherOutlinedSvg, 'SwitcherOutlined');
export const SyncOutlined = wrapSvgIcon(SyncOutlinedSvg, 'SyncOutlined');
export const TableOutlined = wrapSvgIcon(TableOutlinedSvg, 'TableOutlined');
export const TabletOutlined = wrapSvgIcon(TabletOutlinedSvg, 'TabletOutlined');
export const TagOutlined = wrapSvgIcon(TagOutlinedSvg, 'TagOutlined');
export const TagsOutlined = wrapSvgIcon(TagsOutlinedSvg, 'TagsOutlined');
export const TeamOutlined = wrapSvgIcon(TeamOutlinedSvg, 'TeamOutlined');
export const ThunderboltOutlined = wrapSvgIcon(ThunderboltOutlinedSvg, 'ThunderboltOutlined');
export const ToolOutlined = wrapSvgIcon(ToolOutlinedSvg, 'ToolOutlined');
export const ToTopOutlined = wrapSvgIcon(ToTopOutlinedSvg, 'ToTopOutlined');
export const TrademarkCircleOutlined = wrapSvgIcon(TrademarkCircleOutlinedSvg, 'TrademarkCircleOutlined');
export const TrademarkOutlined = wrapSvgIcon(TrademarkOutlinedSvg, 'TrademarkOutlined');
export const TransactionOutlined = wrapSvgIcon(TransactionOutlinedSvg, 'TransactionOutlined');
export const TranslationOutlined = wrapSvgIcon(TranslationOutlinedSvg, 'TranslationOutlined');
export const TrophyOutlined = wrapSvgIcon(TrophyOutlinedSvg, 'TrophyOutlined');
export const TruckOutlined = wrapSvgIcon(TruckOutlinedSvg, 'TruckOutlined');
export const UnderlineOutlined = wrapSvgIcon(UnderlineOutlinedSvg, 'UnderlineOutlined');
export const UndoOutlined = wrapSvgIcon(UndoOutlinedSvg, 'UndoOutlined');
export const UngroupOutlined = wrapSvgIcon(UngroupOutlinedSvg, 'UngroupOutlined');
export const UnlockOutlined = wrapSvgIcon(UnlockOutlinedSvg, 'UnlockOutlined');
export const UnorderedListOutlined = wrapSvgIcon(UnorderedListOutlinedSvg, 'UnorderedListOutlined');
export const UpCircleOutlined = wrapSvgIcon(UpCircleOutlinedSvg, 'UpCircleOutlined');
export const UploadOutlined = wrapSvgIcon(UploadOutlinedSvg, 'UploadOutlined');
export const UpOutlined = wrapSvgIcon(UpOutlinedSvg, 'UpOutlined');
export const UpSquareOutlined = wrapSvgIcon(UpSquareOutlinedSvg, 'UpSquareOutlined');
export const UsbOutlined = wrapSvgIcon(UsbOutlinedSvg, 'UsbOutlined');
export const UserAddOutlined = wrapSvgIcon(UserAddOutlinedSvg, 'UserAddOutlined');
export const UserDeleteOutlined = wrapSvgIcon(UserDeleteOutlinedSvg, 'UserDeleteOutlined');
export const UsergroupAddOutlined = wrapSvgIcon(UsergroupAddOutlinedSvg, 'UsergroupAddOutlined');
export const UsergroupDeleteOutlined = wrapSvgIcon(UsergroupDeleteOutlinedSvg, 'UsergroupDeleteOutlined');
export const UserOutlined = wrapSvgIcon(UserOutlinedSvg, 'UserOutlined');
export const UserSwitchOutlined = wrapSvgIcon(UserSwitchOutlinedSvg, 'UserSwitchOutlined');
export const Vector = wrapSvgIcon(VectorSvg, 'Vector');
export const VerifiedOutlined = wrapSvgIcon(VerifiedOutlinedSvg, 'VerifiedOutlined');
export const VerticalAlignBottomOutlined = wrapSvgIcon(VerticalAlignBottomOutlinedSvg, 'VerticalAlignBottomOutlined');
export const VerticalAlignMiddleOutlined = wrapSvgIcon(VerticalAlignMiddleOutlinedSvg, 'VerticalAlignMiddleOutlined');
export const VerticalAlignOutOutlined = wrapSvgIcon(VerticalAlignOutOutlinedSvg, 'VerticalAlignOutOutlined');
export const VerticalAlignTopOutlined = wrapSvgIcon(VerticalAlignTopOutlinedSvg, 'VerticalAlignTopOutlined');
export const VerticalLeftOutlined = wrapSvgIcon(VerticalLeftOutlinedSvg, 'VerticalLeftOutlined');
export const VerticalRightOutlined = wrapSvgIcon(VerticalRightOutlinedSvg, 'VerticalRightOutlined');
export const VideoCameraAddOutlined = wrapSvgIcon(VideoCameraAddOutlinedSvg, 'VideoCameraAddOutlined');
export const VideoCameraOutlined = wrapSvgIcon(VideoCameraOutlinedSvg, 'VideoCameraOutlined');
export const WalletOutlined = wrapSvgIcon(WalletOutlinedSvg, 'WalletOutlined');
export const WarningFilled = wrapSvgIcon(WarningFilledSvg, 'WarningFilled');
export const WarningOutlined = wrapSvgIcon(WarningOutlinedSvg, 'WarningOutlined');
export const WifiOutlined = wrapSvgIcon(WifiOutlinedSvg, 'WifiOutlined');
export const WomanOutlined = wrapSvgIcon(WomanOutlinedSvg, 'WomanOutlined');
export const ZoomInOutlined = wrapSvgIcon(ZoomInOutlinedSvg, 'ZoomInOutlined');
export const ZoomOutOutlined = wrapSvgIcon(ZoomOutOutlinedSvg, 'ZoomOutOutlined');

export const appIconRegistry: Record<AppIconName, AppIconComponent> = {
  AccountBookOutlined,
  AimOutlined,
  AlertOutlined,
  AlignCenterOutlined,
  AlignLeftOutlined,
  AlignRightOutlined,
  ApartmentOutlined,
  ApiOutlined,
  AppstoreAddOutlined,
  AppstoreOutlined,
  ArchiveOutlined,
  AreaChartOutlined,
  ArrowDownOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  AudioMutedOutlined,
  AudioOutlined,
  AuditOutlined,
  BackwardOutlined,
  BankOutlined,
  BarChartOutlined,
  BarcodeOutlined,
  BarsOutlined,
  BellOutlined,
  BgColorsOutlined,
  BlockOutlined,
  BoldOutlined,
  BorderBottomOutlined,
  BorderHorizontalOutlined,
  BorderInnerOutlined,
  BorderLeftOutlined,
  BorderlessTableOutlined,
  BorderOuterOutlined,
  BorderOutlined,
  BorderRightOutlined,
  BorderTopOutlined,
  BorderVerticleOutlined,
  BoxPlotOutlined,
  BranchesOutlined,
  BugOutlined,
  BuildOutlined,
  BulbOutlined,
  CalculatorOutlined,
  CalendarOutlined,
  CameraOutlined,
  CaretDownOutlined,
  CarOutlined,
  CarryOutOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  CheckOutlined,
  CheckSquareOutlined,
  CiCircleOutlined,
  CiOutlined,
  ClearOutlined,
  ClockCircleOutlined,
  CloseCircleFilled,
  CloseCircleOutlined,
  CloseOutlined,
  CloseSquareOutlined,
  CloudDownloadOutlined,
  CloudOutlined,
  CloudServerOutlined,
  CloudSyncOutlined,
  ClusterOutlined,
  CodeOutlined,
  CoffeeOutlined,
  ColumnHeightOutlined,
  ColumnWidthOutlined,
  CommentOutlined,
  CompassOutlined,
  CompressOutlined,
  ConsoleSqlOutlined,
  ContactsOutlined,
  ContainerOutlined,
  ControlOutlined,
  CopyOutlined,
  CopyrightCircleOutlined,
  CopyrightOutlined,
  CreditCardOutlined,
  CrownOutlined,
  CustomerServiceOutlined,
  DashboardOutlined,
  DashOutlined,
  DatabaseOutlined,
  DeleteColumnOutlined,
  DeleteOutlined,
  DeleteRowOutlined,
  DeliveredProcedureOutlined,
  DeploymentUnitOutlined,
  DesktopOutlined,
  DiffOutlined,
  DisconnectOutlined,
  DislikeOutlined,
  DollarCircleOutlined,
  DollarOutlined,
  DotChartOutlined,
  DoubleLeftOutlined,
  DoubleRightOutlined,
  DownCircleOutlined,
  DownloadOutlined,
  DownOutlined,
  DownSquareOutlined,
  DragOutlined,
  EditOutlined,
  EllipsisOutlined,
  EnterOutlined,
  EnvironmentOutlined,
  EuroCircleOutlined,
  EuroOutlined,
  ExceptionOutlined,
  ExclamationCircleOutlined,
  ExclamationOutlined,
  ExpandAltOutlined,
  ExpandOutlined,
  ExperimentOutlined,
  ExportOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  FallOutlined,
  FastBackwardOutlined,
  FastForwardOutlined,
  FieldBinaryOutlined,
  FieldNumberOutlined,
  FieldStringOutlined,
  FieldTimeOutlined,
  FileAddOutlined,
  FileDoneOutlined,
  FileExcelOutlined,
  FileExclamationOutlined,
  FileGifOutlined,
  FileImageOutlined,
  FileJpgOutlined,
  FileMarkdownOutlined,
  FileOutlined,
  FilePdfOutlined,
  FilePptOutlined,
  FileProtectOutlined,
  FileSearchOutlined,
  FileSyncOutlined,
  FileTextOutlined,
  FileUnknownOutlined,
  FileWordOutlined,
  FileZipOutlined,
  FilterFilled,
  FilterOutlined,
  FireOutlined,
  FlagOutlined,
  FolderAddOutlined,
  FolderOpenOutlined,
  FolderOutlined,
  FolderViewOutlined,
  FontColorsOutlined,
  FontSizeOutlined,
  ForkOutlined,
  FormatPainterOutlined,
  FormOutlined,
  ForwardOutlined,
  FrownOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  FunctionOutlined,
  FundOutlined,
  FundProjectionScreenOutlined,
  FundViewOutlined,
  FunnelPlotOutlined,
  GatewayOutlined,
  GifOutlined,
  GiftOutlined,
  GlobalOutlined,
  GoBackOutlined,
  GoForwardOutlined,
  GoldOutlined,
  GroupOutlined,
  HddOutlined,
  HeartOutlined,
  HeatMapOutlined,
  HighlightOutlined,
  HistoryOutlined,
  HolderOutlined,
  HourglassOutlined,
  IdcardOutlined,
  ImportOutlined,
  InboxOutlined,
  InfoCircleFilled,
  InfoCircleOutlined,
  InfoOutlined,
  InsertRowAboveOutlined,
  InsertRowBelowOutlined,
  InsertRowLeftOutlined,
  InsertRowRightOutlined,
  InsuranceOutlined,
  InteractionOutlined,
  IssuesCloseOutlined,
  ItalicOutlined,
  KeyOutlined,
  LaptopOutlined,
  LeftCircleOutlined,
  LeftOutlined,
  LeftSquareOutlined,
  LikeOutlined,
  LineChartOutlined,
  LineHeightOutlined,
  LineOutlined,
  LinkOutlined,
  Loading3QuartersOutlined,
  LoadingOutlined,
  LockOutlined,
  LoginOutlined,
  LogoutOutlined,
  MacCommandOutlined,
  MailOutlined,
  ManOutlined,
  MedicineBoxOutlined,
  MehOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  MergeCellsOutlined,
  MergeOutlined,
  MessageOutlined,
  MinusCircleOutlined,
  MinusOutlined,
  MinusSquareOutlined,
  MobileOutlined,
  MoneyCollectOutlined,
  MonitorOutlined,
  MoonOutlined,
  MoreOutlined,
  NodeCollapseOutlined,
  NodeExpandOutlined,
  NodeIndexOutlined,
  NotificationOutlined,
  NumberOutlined,
  OneToOneOutlined,
  OrderedListOutlined,
  PaperClipOutlined,
  PartitionOutlined,
  PauseCircleOutlined,
  PauseOutlined,
  PayCircleOutlined,
  PercentageOutlined,
  PhoneOutlined,
  PicCenterOutlined,
  PicLeftOutlined,
  PicRightOutlined,
  PictureOutlined,
  PieChartOutlined,
  PlayCircleOutlined,
  PlaySquareOutlined,
  PlusCircleOutlined,
  PlusOutlined,
  PlusSquareOutlined,
  PoundCircleOutlined,
  PoundOutlined,
  PoweroffOutlined,
  PrinterOutlined,
  ProductOutlined,
  ProfileOutlined,
  ProjectOutlined,
  PropertySafetyOutlined,
  PullRequestOutlined,
  PushpinOutlined,
  QrcodeOutlined,
  QuestionCircleOutlined,
  QuestionOutlined,
  RadarChartOutlined,
  RadiusBottomleftOutlined,
  RadiusBottomrightOutlined,
  RadiusSettingOutlined,
  RadiusUpleftOutlined,
  RadiusUprightOutlined,
  ReadFilled,
  ReadOutlined,
  ReconciliationOutlined,
  RedEnvelopeOutlined,
  RedoOutlined,
  ReloadOutlined,
  RestOutlined,
  RetweetOutlined,
  RightCircleOutlined,
  RightOutlined,
  RightSquareOutlined,
  RiseOutlined,
  RobotOutlined,
  RocketOutlined,
  RollbackOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SafetyCertificateOutlined,
  SafetyOutlined,
  SaveOutlined,
  ScanOutlined,
  ScheduleOutlined,
  ScissorOutlined,
  SearchOutlined,
  SecurityScanOutlined,
  SelectOutlined,
  SendOutlined,
  SettingFilled,
  SettingOutlined,
  ShakeOutlined,
  ShareAltOutlined,
  ShiActivityNodeApproved,
  ShiActivityNodeMerged,
  ShiActivityNodePipelineFailed,
  ShiActivityNodePipelinePassed,
  ShiActivityNodeRejected,
  ShiIconArrowLeft,
  ShiIconArrowRight,
  ShiIconBook,
  ShiIconCircleDot,
  ShiIconCode,
  ShiIconDiamond,
  ShiIconDiamondFill,
  ShiIconFile,
  ShiIconFileCheck2,
  ShiIconFileCodeLine,
  ShiIconFileInput,
  ShiIconFileList,
  ShiIconGitArchive,
  ShiIconGitCommitLine,
  ShiIconGitRepository,
  ShiIconHome,
  ShiIconIssueLine,
  ShiIconKey,
  ShiIconListFilter,
  ShiIconMenu,
  ShiIconMenuTree,
  ShiIconMergeRequest,
  ShiIconPanelLeft,
  ShiIconPeople,
  ShiIconPullRequestClosedOutlined,
  ShiIconRino,
  ShiIconRocket,
  ShiIconSecurityCritical,
  ShiIconSecurityHigh,
  ShiIconSecurityLow,
  ShiIconSecurityMedium,
  ShiIconSecurityVeryHigh,
  ShiIconSecurityVeryLow,
  ShiIconSettings,
  ShiIconShield,
  ShiIconStarFilled,
  ShiIconSettingCircleFilled,
  ShiIconTechGuy,
  ShiIconTestTubeDiagonal,
  ShiIconTimer,
  ShiIconTimer2,
  ShiIconUpload,
  ShiIconUserCheck,
  ShopOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  ShrinkOutlined,
  SignatureOutlined,
  SisternodeOutlined,
  SkinOutlined,
  SlidersOutlined,
  SmallDashOutlined,
  SmileOutlined,
  SnippetsOutlined,
  SolutionOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
  SortNeutralOutlined,
  SoundOutlined,
  SplitCellsOutlined,
  StarFilled,
  StarOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  StockOutlined,
  StopOutlined,
  StrikethroughOutlined,
  SubnodeOutlined,
  SunOutlined,
  SwapLeftOutlined,
  SwapOutlined,
  SwapRightOutlined,
  SwitcherOutlined,
  SyncOutlined,
  TableOutlined,
  TabletOutlined,
  TagOutlined,
  TagsOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  ToolOutlined,
  ToTopOutlined,
  TrademarkCircleOutlined,
  TrademarkOutlined,
  TransactionOutlined,
  TranslationOutlined,
  TrophyOutlined,
  TruckOutlined,
  UnderlineOutlined,
  UndoOutlined,
  UngroupOutlined,
  UnlockOutlined,
  UnorderedListOutlined,
  UpCircleOutlined,
  UploadOutlined,
  UpOutlined,
  UpSquareOutlined,
  UsbOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
  UsergroupAddOutlined,
  UsergroupDeleteOutlined,
  UserOutlined,
  UserSwitchOutlined,
  Vector,
  VerifiedOutlined,
  VerticalAlignBottomOutlined,
  VerticalAlignMiddleOutlined,
  VerticalAlignOutOutlined,
  VerticalAlignTopOutlined,
  VerticalLeftOutlined,
  VerticalRightOutlined,
  VideoCameraAddOutlined,
  VideoCameraOutlined,
  WalletOutlined,
  WarningFilled,
  WarningOutlined,
  WifiOutlined,
  WomanOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
};

export const appIconNames = Object.keys(appIconRegistry) as AppIconName[];
